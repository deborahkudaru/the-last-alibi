import Phaser from 'phaser'
import type { SearchScene as SceneData, Target } from '../levels/types'
import { settings } from '../settings'
import { LitRoom } from './LitRoom'
import { NOISE_PENALTY, SearchRound } from './searchRound'
import { clampView, pixels, type View, visible, zoomAt } from './view'

const HINT_RECHARGE = 20 // seconds
const TORCH_REACH = 130
const DRAG_START = 9 // how far a finger moves before a tap becomes a drag
const TIDY_EVERY = 8 // seconds
const TIDY_PAIRS = 3
const BALLOON = { count: 30, size: 104 }
const STEPS = { quiet: 7, warning: 1.3, danger: 2.6 } // seconds

/** Every room is drawn at this size, then scaled to the screen. */
export const SCENE = { width: 1280, height: 720 }

export interface SearchCallbacks {
  onFound: (target: Target, combo: number) => void
  onMiss: () => void
  onChange: () => void
  onBlackout: (started: boolean) => void
  /** An object was moved, a new match was struck, a shutter fell, another corner was lit, the screens began to talk again, the alarm sounded, or somebody is walking past. */
  onTwist: () => void
  /** The browser took the graphics away (a driver reset, or waking from sleep), or gave them back. */
  onPicture: (lost: boolean) => void
}

export class SearchScene extends Phaser.Scene {
  readonly round: SearchRound
  seconds = 0
  hintReadyAt = 0
  frozen = false

  private view: View = { x: SCENE.width / 2, y: SCENE.height / 2, zoom: 1 }
  private press: { x: number; y: number; dragging: boolean } | null = null
  private pinch: { distance: number; zoom: number } | null = null
  /** Set unless the browser cannot draw lights. */
  private room: LitRoom | null = null
  private sprites = new Map<string, Phaser.GameObjects.Image>()
  private darkness!: Phaser.GameObjects.Image
  private shade!: Phaser.GameObjects.Rectangle
  private crosshair!: Phaser.GameObjects.Arc
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter
  private held = new Set<string>()
  private clear = true
  /** What has been in the one lit corner. */
  private readonly lit = new Set<string>()
  private tidyAt = Infinity
  /** The lamp is out, so taps do not count. */
  private covered = false
  /** When the next footsteps start, and whether somebody is at the door now. */
  private stepsAt = Infinity
  private listening = false
  /** Where every drawn object is now. */
  private places = new Map<string, { x: number; y: number; size: number }>()
  private balloons: Phaser.GameObjects.Image[] = []
  private lastSecond = -1
  private readonly calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  constructor(
    private readonly level: SceneData,
    private readonly images: Map<string, HTMLImageElement | HTMLCanvasElement>,
    /** Screen pixels for each CSS pixel. */
    private readonly density: number,
    /** The colour that makes each object belong where it stands. */
    private readonly tints: Map<string, number>,
    private readonly callbacks: SearchCallbacks,
  ) {
    super('search')
    this.round = new SearchRound(level.targets)
  }

  create() {
    for (const [key, image] of this.images) {
      if (key.endsWith('-relief')) continue
      const relief = this.images.get(`${key}-relief`)
      if (image instanceof HTMLCanvasElement) this.textures.addCanvas(key, image)
      else this.textures.addImage(key, image, relief as HTMLImageElement | undefined)
    }
    this.makeLightTextures()
    this.renderer.on('losewebgl', () => this.callbacks.onPicture(true))
    this.renderer.on('restorewebgl', () => this.callbacks.onPicture(false))

    const { width, height } = SCENE
    // An upright phone sees part of the room, so it starts at the far end and turns to the lamp.
    this.look({ ...this.view, x: width })
    let shape = this.scale.width
    this.scale.on('resize', () => {
      // Turning the phone starts again from the widest view.
      const turned = shape !== this.scale.width
      shape = this.scale.width
      this.look({ ...this.view, zoom: turned ? 1 : this.view.zoom })
    })
    if (this.renderer.type === Phaser.WEBGL) {
      this.room = new LitRoom(this, SCENE, this.level.light, this.level.painting, this.calm)
    } else {
      this.add.image(width / 2, height / 2, 'room').setDisplaySize(width, height)
    }

    for (const target of [...this.level.targets, ...this.level.decoys]) {
      if (target.painted) continue
      const sprite = this.add.image(target.x, target.y, target.id).setDisplaySize(target.size, target.size)
      // Slightly dimmed, so objects sit in the room instead of floating on top of it.
      sprite.setAngle(target.angle ?? 0).setTint(this.tints.get(target.id) ?? 0xffffff)
      this.room?.add(target.id, sprite)
      this.sprites.set(target.id, sprite)
      this.places.set(target.id, { x: target.x, y: target.y, size: target.size })
    }

    this.add.particles(0, 0, 'light', {
      x: { min: 0, max: width },
      y: { min: 0, max: height },
      lifespan: 7000,
      speedX: { min: -14, max: 6 },
      speedY: { min: -6, max: 8 },
      scale: { min: 0.012, max: 0.035 },
      alpha: { start: 0, end: 0.5, ease: 'Sine.easeInOut' },
      tint: 0xffe6c4,
      frequency: 140,
      blendMode: 'ADD',
    }).setDepth(9)

    this.sparks = this.add
      .particles(0, 0, 'light', {
        speed: { min: 60, max: 300 },
        lifespan: 650,
        scale: { start: 0.11, end: 0 },
        tint: [0xffffff, 0x9fd4ff, 0xd8ecff],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(60)

    this.darkness = this.add.image(width / 2, height / 2, 'darkness').setScale(2).setDepth(50).setAlpha(0)
    // Darkens what the torch shows, for a match that is burning down.
    this.shade = this.add.rectangle(width / 2, height / 2, width, height, 0x03060c).setDepth(51).setAlpha(0)
    this.crosshair = this.add.circle(width / 2, height / 2, 20).setStrokeStyle(4, 0xbfe2ff).setDepth(70).setVisible(false)

    this.input.addPointer(1)
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.pressDown(p))
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.pressMove(p))
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => this.pressUp(p))
    this.input.on('wheel', (p: Phaser.Input.Pointer, _over: unknown, _dx: number, dy: number) => {
      this.look(zoomAt(this.view, this.view.zoom * Math.exp(-dy * 0.0012), this.at(p), this.scale, SCENE))
    })
  }

  /** The point of the room under a finger or the mouse. */
  private at(p: Phaser.Input.Pointer) {
    const scale = pixels(this.view, this.scale, SCENE)
    return { x: this.view.x + (p.x - this.scale.width / 2) / scale, y: this.view.y + (p.y - this.scale.height / 2) / scale }
  }

  private look(view: View) {
    this.view = clampView(view, this.scale, SCENE)
    this.cameras.main.setZoom(pixels(this.view, this.scale, SCENE)).centerOn(this.view.x, this.view.y)
  }

  /** Turns the view smoothly, for example towards a hint. */
  private turnTo(x: number, y: number, duration = 500) {
    this.tweens.killTweensOf(this.view)
    if (this.calm) return this.look({ ...this.view, x, y })
    // Aim for somewhere the view can really be, so it does not stop suddenly at a wall.
    const to = clampView({ ...this.view, x, y }, this.scale, SCENE)
    this.tweens.add({ targets: this.view, x: to.x, y: to.y, duration, ease: 'Sine.easeInOut', onUpdate: (_tween, view: View) => this.look({ ...view }), persist: false })
  }

  /** True when a good part of the room is out of sight, so looking around means dragging. */
  private get roaming() {
    return visible(this.view, this.scale, SCENE).width < SCENE.width * 0.8
  }

  private pressDown(p: Phaser.Input.Pointer) {
    this.tweens.killTweensOf(this.view)
    this.crosshair.setVisible(false)
    const { pointer1, pointer2 } = this.input
    if (pointer1.isDown && pointer2.isDown) {
      this.press = null
      this.pinch = { distance: Phaser.Math.Distance.BetweenPoints(pointer1, pointer2), zoom: this.view.zoom }
      return
    }
    this.press = { x: p.x, y: p.y, dragging: false }
  }

  private pressMove(p: Phaser.Input.Pointer) {
    const { pointer1, pointer2 } = this.input
    if (this.pinch && pointer1.isDown && pointer2.isDown) {
      const spread = Phaser.Math.Distance.BetweenPoints(pointer1, pointer2) / this.pinch.distance
      const middle = this.at({ x: (pointer1.x + pointer2.x) / 2, y: (pointer1.y + pointer2.y) / 2 } as Phaser.Input.Pointer)
      return this.look(zoomAt(this.view, this.pinch.zoom * spread, middle, this.scale, SCENE))
    }
    const { press } = this
    const seen = visible(this.view, this.scale, SCENE)
    const canPan = seen.width < SCENE.width - 1 || seen.height < SCENE.height - 1
    if (press && canPan) {
      if (!press.dragging && Math.hypot(p.x - press.x, p.y - press.y) > DRAG_START * this.density) press.dragging = true
      if (press.dragging) {
        const scale = pixels(this.view, this.scale, SCENE)
        this.look({ ...this.view, x: this.view.x - (p.x - press.x) / scale, y: this.view.y - (p.y - press.y) / scale })
        Object.assign(press, { x: p.x, y: p.y })
      }
    }
    const { x, y } = this.at(p)
    // Dragging the view keeps the torch in the middle of it, like a light on a helmet.
    this.aim(p.wasTouch && this.roaming ? this.view.x : x, y)
  }

  private pressUp(p: Phaser.Input.Pointer) {
    const { press } = this
    this.press = null
    if (this.pinch) {
      if (!this.input.pointer1.isDown && !this.input.pointer2.isDown) this.pinch = null
      return
    }
    if (!press || press.dragging) return
    const { x, y } = this.at(p)
    const distance = Math.hypot(x - this.darkness.x, y - this.darkness.y)
    this.aim(x, y)
    // By touch, tapping a dark corner is how you point the torch, so it is not a mistake.
    const pointing = !this.clear && p.wasTouch && distance > TORCH_REACH
    if (pointing && !this.round.hit(x, y)) return
    this.tap(x, y)
  }

  /** Arrow keys move a crosshair and Enter or Space taps, for playing without a mouse. */
  key(key: string, down: boolean): boolean {
    if (key.startsWith('Arrow')) {
      if (down) this.held.add(key)
      else this.held.delete(key)
      if (down) {
        this.crosshair.setVisible(true)
        this.nudge(key, 10) // so a quick press always moves a little
      }
      return true
    }
    if ((key === 'Enter' || key === ' ') && this.crosshair.visible) {
      if (down) this.tap(this.crosshair.x, this.crosshair.y)
      return true
    }
    return false
  }

  /** Called once, when the player starts searching. */
  begin() {
    this.turnTo(this.level.light.x + 200, SCENE.height / 2, 1900)
  }

  freeze(frozen: boolean) {
    this.frozen = frozen
    this.held.clear()
  }

  hint(): Target | undefined {
    if (this.frozen || this.seconds < this.hintReadyAt) return
    const target = this.round.listed.find((t) => t !== null)
    if (!target) return
    this.hintReadyAt = this.seconds + HINT_RECHARGE
    this.ring(target)
    this.callbacks.onChange()
    return target
  }

  /** The same help as a hint, but nobody had to ask, and the hint is still there to use. */
  pointAt(id: string): boolean {
    const target = this.round.listed.find((t) => t?.id === id)
    // Not while the lamp is out, or while taps are dangerous.
    if (!target || this.frozen || this.covered || this.listening) return false
    this.ring(target)
    return true
  }

  private ring(target: Target) {
    if (!this.clear) this.aim(target.x, target.y)
    this.showOnScreen(target.x, target.y)
    const ring = this.add.circle(target.x, target.y, target.size).setStrokeStyle(6, 0xbfe2ff).setDepth(65).setScale(2.4)
    this.tweens.add({ targets: ring, scale: 0.8, duration: 550, yoyo: true, repeat: 1, onComplete: () => ring.destroy() })
  }

  update() {
    if (this.frozen) return
    // Real elapsed time. Phaser's own delta slows down on weak phones.
    const elapsed = Math.min(this.game.loop.rawDelta, 250) / 1000
    this.seconds += elapsed

    for (const key of this.held) this.nudge(key, 420 * elapsed)
    this.room?.update(elapsed)

    if (this.seconds >= this.tidyAt) {
      this.tidyAt = this.seconds + TIDY_EVERY
      this.tidy()
    }

    if (this.seconds >= this.stepsAt && !this.listening) {
      const since = this.seconds - this.stepsAt
      if (this.shade.alpha === 0) {
        this.shade.setAlpha(0.3)
        this.callbacks.onTwist()
      }
      if (since >= STEPS.warning) {
        this.listening = true
        this.shade.setAlpha(0.66)
      }
    } else if (this.listening && this.seconds >= this.stepsAt + STEPS.warning + STEPS.danger) {
      this.quiet(this.seconds + STEPS.quiet)
    }

    const second = Math.floor(this.seconds)
    if (second !== this.lastSecond) {
      this.lastSecond = second
      this.callbacks.onChange()
    }
  }

  private nudge(key: string, distance: number) {
    const dx = { ArrowLeft: -distance, ArrowRight: distance }[key] ?? 0
    const dy = { ArrowUp: -distance, ArrowDown: distance }[key] ?? 0
    this.aim(
      Phaser.Math.Clamp(this.crosshair.x + dx, 0, SCENE.width),
      Phaser.Math.Clamp(this.crosshair.y + dy, 0, SCENE.height),
    )
    if (!this.tweens.isTweening(this.view)) this.showOnScreen(this.crosshair.x, this.crosshair.y)
  }

  private showOnScreen(x: number, y: number) {
    const { width, height } = visible(this.view, this.scale, SCENE)
    if (Math.abs(x - this.view.x) > width * 0.4 || Math.abs(y - this.view.y) > height * 0.4) this.turnTo(x, y)
  }

  private aim(x: number, y: number) {
    if (this.frozen) return
    this.room?.aim(x, y)
    this.darkness.setPosition(x, y)
    this.crosshair.setPosition(x, y)
  }

  private tap(x: number, y: number) {
    if (this.frozen || this.round.done || this.covered) return
    if (this.listening) {
      this.round.makeNoise()
      if (settings.shake) this.cameras.main.shake(200, 0.006)
      this.popup(x, y, `Too loud! -${NOISE_PENALTY}`, '#ff9aa8', 28)
      this.callbacks.onMiss()
      return this.callbacks.onChange()
    }
    if (this.pop(x, y)) return
    const result = this.round.tap(x, y, this.seconds)
    if (result.type === 'miss') {
      if (settings.shake) this.cameras.main.shake(130, 0.004)
      const real = [...this.places.values()].some((p) => Math.hypot(p.x - x, p.y - y) <= p.size / 2)
      this.popup(x, y, real ? 'Not on the list' : 'Nothing there', '#ff9aa8', 22)
      this.callbacks.onMiss()
    } else {
      const { target, points, combo } = result
      this.sparks.explode(16 + combo * 6, target.x, target.y)
      this.popup(target.x, target.y - 30, combo > 1 ? `+${points}  x${combo}` : `+${points}`, '#d6ecff', 28 + combo * 4)
      this.collect(target)
      this.callbacks.onFound(target, combo)
      if (this.round.found === this.level.blackout.from) this.setClear(false)
      if (this.round.found === this.level.blackout.until) this.setClear(true)
    }
    this.callbacks.onChange()
  }

  private collect(target: Target) {
    const sprite = this.sprites.get(target.id)
    if (!sprite) return
    this.sprites.delete(target.id)
    this.places.delete(target.id)
    this.tweens.killTweensOf(sprite)
    this.room?.remove(target.id)
    sprite.setLighting(false)
    sprite.clearTint().setDepth(62)
    this.tweens.chain({
      targets: sprite,
      tweens: [
        { scale: sprite.scale * 2.1, angle: 0, duration: 260, ease: 'Back.easeOut' },
        { y: SCENE.height + 90, scale: sprite.scale * 0.6, alpha: 0, delay: 180, duration: 380, ease: 'Cubic.easeIn' },
      ],
      onComplete: () => sprite.destroy(),
    })
  }

  private popup(x: number, y: number, text: string, color: string, size: number) {
    const label = this.add
      .text(Phaser.Math.Clamp(x, 110, SCENE.width - 110), Math.max(y, 60), text, {
        fontFamily: 'Alegreya, Georgia, serif', fontStyle: 'bold', fontSize: size, color, stroke: '#050a12', strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setDepth(80)
      .setResolution(this.cameras.main.zoom)
    this.tweens.add({ targets: label, y: label.y - 55, alpha: 0, delay: 350, duration: 650, onComplete: () => label.destroy() })
  }

  /** They cover whatever is still to be found, and some of the rest. Only the balloons move. */
  private dropBalloons() {
    const { width, height } = SCENE
    const spots = this.round.listed.flatMap((t) => (t ? [{ x: t.x, y: t.y }] : []))
    while (spots.length < BALLOON.count) spots.push({ x: 40 + Math.random() * (width - 80), y: 250 + Math.random() * (height - 290) })
    for (const [i, spot] of spots.entries()) {
      const x = spot.x + (Math.random() - 0.5) * 26
      const y = spot.y + (Math.random() - 0.5) * 20
      const size = BALLOON.size * (0.85 + Math.random() * 0.3)
      const balloon = this.add.image(x, y, `balloon-${i % 3 === 0 ? 'white' : 'pink'}`).setDisplaySize(size, size * 1.15).setAngle((Math.random() - 0.5) * 36).setDepth(30 + i / 100)
      this.balloons.push(balloon)
      if (this.calm) continue
      balloon.setPosition(x + (Math.random() - 0.5) * 160, -80)
      this.tweens.add({ targets: balloon, x, y, delay: i * 45, duration: 1100 + Math.random() * 700, ease: 'Sine.easeOut' })
    }
  }

  /** Pops the balloon in front, if there is one under the tap. It costs nothing. */
  private pop(x: number, y: number) {
    const hit = [...this.balloons].reverse().find((b) => Math.hypot((b.x - x) / b.displayWidth, (b.y - y) / b.displayHeight) < 0.46)
    if (!hit) return false
    this.balloons = this.balloons.filter((b) => b !== hit)
    this.tweens.killTweensOf(hit)
    this.sparks.explode(10, hit.x, hit.y)
    hit.destroy()
    this.callbacks.onTwist()
    return true
  }

  private clearBalloons() {
    for (const balloon of this.balloons) {
      this.tweens.killTweensOf(balloon)
      this.tweens.add({ targets: balloon, y: balloon.y + 60, alpha: 0, duration: 450, onComplete: () => balloon.destroy() })
    }
    this.balloons = []
  }

  /** The lamp goes out, and some things are somewhere else when it comes back. Nothing is ever seen moving. */
  private tidy() {
    this.covered = true
    this.callbacks.onTwist()
    this.tweens.chain({
      targets: this.shade,
      tweens: [
        { alpha: 1, duration: 350, onComplete: () => this.swapSome() },
        { alpha: 0, delay: 450, duration: 450, onStart: () => (this.covered = false) },
      ],
    })
  }

  /** Random pairs trade places, each object standing where the other one stood. */
  private swapSome() {
    const ids = Phaser.Utils.Array.Shuffle([...this.places.keys()]).slice(0, TIDY_PAIRS * 2)
    for (let i = 0; i + 1 < ids.length; i += 2) {
      const [first, second] = [ids[i]!, ids[i + 1]!]
      const a = this.places.get(first)!
      const b = this.places.get(second)!
      const spotA = { x: b.x, y: b.y + (b.size - a.size) / 2 }
      const spotB = { x: a.x, y: a.y + (a.size - b.size) / 2 }
      for (const [id, place, spot] of [[first, a, spotA], [second, b, spotB]] as const) {
        Object.assign(place, spot)
        this.round.move(id, spot.x, spot.y)
        this.sprites.get(id)?.setPosition(spot.x, spot.y)
      }
    }
  }

  private quiet(until: number) {
    this.listening = false
    this.shade.setAlpha(0)
    this.stepsAt = until
  }

  private setClear(clear: boolean) {
    if (this.level.blackout.kind === 'footsteps') {
      // The first ones come soon, so the warning makes sense.
      this.quiet(clear ? Infinity : this.seconds + 2.5)
      this.callbacks.onBlackout(!clear)
      return
    }
    if (this.level.blackout.kind === 'balloons') {
      if (clear) this.clearBalloons()
      else this.dropBalloons()
      this.callbacks.onBlackout(!clear)
      return
    }
    if (this.level.blackout.kind === 'screens') {
      this.room?.play(!clear, this.callbacks.onTwist)
      this.callbacks.onBlackout(!clear)
      return
    }
    if (this.level.blackout.kind === 'tidy') {
      this.tidyAt = clear ? Infinity : this.seconds + 1.5
      this.callbacks.onBlackout(!clear)
      return
    }
    this.clear = clear
    // Dust and smoke are in the air, not in the light.
    const { kind } = this.level.blackout
    if (this.room && kind !== 'dust' && kind !== 'smoke') {
      if (kind === 'flicker') this.room.flicker(!clear)
      else if (kind === 'match') this.room.match(!clear, this.callbacks.onTwist)
      else if (kind === 'party') this.room.party(!clear)
      else if (kind === 'shutters') this.room.shut(!clear, this.callbacks.onTwist)
      else if (kind === 'lies') this.room.lies(!clear, () => this.nextLie(), this.callbacks.onTwist)
      else if (kind === 'headlamps') this.room.lightTheCar(!clear, this.roaming ? 1.1 : 0.6)
      else if (kind === 'alarm') this.room.alarm(!clear, this.callbacks.onTwist)
      else if (kind === 'corners') this.room.corners(!clear, this.roaming ? 0.9 : 0.5, () => this.nextCorner(), this.callbacks.onTwist)
      else this.room.setPower(clear)
      return this.callbacks.onBlackout(!clear)
    }
    this.tweens.killTweensOf([this.darkness, this.shade])
    this.shade.setAlpha(0)
    if (!clear && this.level.blackout.kind === 'match') {
      this.callbacks.onTwist()
      if (!this.calm) this.tweens.add({ targets: this.shade, alpha: 0.88, duration: 6500, ease: 'Quad.easeIn', repeatDelay: 300, repeat: -1, onRepeat: () => this.callbacks.onTwist() })
    }
    if (!clear && this.level.blackout.kind === 'flicker' && !this.calm) {
      // Fades slowly on purpose. Fast flashing is unsafe for some players.
      this.tweens.add({ targets: this.darkness, alpha: 1, duration: 700, hold: 1500, repeatDelay: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    } else {
      this.tweens.add({ targets: this.darkness, alpha: clear ? 0 : 1, duration: this.calm ? 300 : 700, ease: 'Bounce.easeOut' })
    }
    this.callbacks.onBlackout(!clear)
  }

  /** The part of the room with the thing that was lit longest ago, so everything on the list gets its turn. */
  private nextCorner() {
    const waiting = this.round.listed.filter((t) => t !== null)
    const target = waiting.find((t) => !this.lit.has(t.id)) ?? waiting[0]
    if (!target) return this.level.light
    if (this.lit.has(target.id)) this.lit.clear()
    this.lit.add(target.id)
    // Not exactly on it. That would be a hint.
    const { width, height } = SCENE
    return { x: width * (target.x < width / 2 ? 0.25 : 0.75), y: height * (target.y < height / 2 ? 0.34 : 0.68) }
  }

  /** Something that is not on the list, and is in sight. */
  private nextLie() {
    const { decoys } = this.level
    const near = decoys.filter((d) => !this.roaming || Math.abs(d.x - this.view.x) < 300)
    const from = near.length ? near : decoys
    const next = from.find((d) => !this.lit.has(d.id)) ?? from[0]!
    if (this.lit.has(next.id)) for (const d of from) this.lit.delete(d.id)
    this.lit.add(next.id)
    return { x: next.x, y: next.y }
  }

  private makeLightTextures() {
    const light = this.textures.createCanvas('light', 128, 128)!
    let gradient = light.context.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.35, 'rgba(255,255,255,.45)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    light.context.fillStyle = gradient
    light.context.fillRect(0, 0, 128, 128)
    light.refresh()

    for (const [name, [shine, body, edge]] of Object.entries({ pink: ['#ffd3ea', '#e8489f', '#8c1a5c'], white: ['#ffffff', '#ecdfe2', '#a08d97'] })) {
      const balloon = this.textures.createCanvas(`balloon-${name}`, 192, 220)!
      const { context: c } = balloon
      const skin = c.createRadialGradient(72, 62, 6, 96, 96, 100)
      skin.addColorStop(0, shine!)
      skin.addColorStop(0.3, body!)
      skin.addColorStop(1, edge!)
      c.fillStyle = skin
      c.beginPath()
      c.ellipse(96, 98, 84, 94, 0, 0, Math.PI * 2)
      c.fill()
      c.beginPath()
      c.moveTo(96, 186); c.lineTo(108, 208); c.lineTo(84, 208)
      c.closePath()
      c.fill()
      c.fillStyle = 'rgba(255,255,255,.6)'
      c.beginPath()
      c.ellipse(66, 52, 13, 24, 0.6, 0, Math.PI * 2)
      c.fill()
      balloon.refresh()
    }

    // Drawn at twice the scene size, so it still covers the room with the torch in a corner.
    const { width, height } = SCENE
    const dark = this.textures.createCanvas('darkness', width, height)!
    const air = ({ dust: '158,134,104', smoke: '104,106,112' } as Partial<Record<string, string>>)[this.level.blackout.kind]
    const colour = air ?? '3,6,12'
    gradient = dark.context.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, air ? 120 : 95)
    gradient.addColorStop(0, `rgba(${colour},0)`)
    gradient.addColorStop(0.6, `rgba(${colour},.25)`)
    gradient.addColorStop(1, `rgba(${colour},${air ? 0.93 : 0.965})`)
    dark.context.fillStyle = gradient
    dark.context.fillRect(0, 0, width, height)
    dark.refresh()
  }
}
