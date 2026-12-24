import Phaser from 'phaser'
import type { SearchScene as SceneData, Target } from '../levels/types'
import { settings } from '../settings'
import { NOISE_PENALTY, SearchRound } from './searchRound'

const HINT_RECHARGE = 20 // seconds
const TORCH_REACH = 130
const TIDY_EVERY = 8 // seconds
const TIDY_PAIRS = 3
const STEPS = { quiet: 7, warning: 1.3, danger: 2.6 } // seconds

/** Every room is drawn at this size, then scaled to the screen. */
export const SCENE = { width: 1280, height: 720 }

export interface SearchCallbacks {
  onFound: (target: Target, combo: number) => void
  onMiss: () => void
  onChange: () => void
  onBlackout: (started: boolean) => void
  /** An object was moved, a new match was struck, or somebody is walking past. */
  onTwist: () => void
  /** The browser took the graphics away (a driver reset, or waking from sleep), or gave them back. */
  onPicture: (lost: boolean) => void
}

export class SearchScene extends Phaser.Scene {
  readonly round: SearchRound
  seconds = 0
  hintReadyAt = 0
  frozen = false

  private sprites = new Map<string, Phaser.GameObjects.Image>()
  private darkness!: Phaser.GameObjects.Image
  private shade!: Phaser.GameObjects.Rectangle
  private glow!: Phaser.GameObjects.Image
  private crosshair!: Phaser.GameObjects.Arc
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter
  private held = new Set<string>()
  private clear = true
  private tidyAt = Infinity
  /** The lamp is out, so taps do not count. */
  private covered = false
  /** When the next footsteps start, and whether somebody is at the door now. */
  private stepsAt = Infinity
  private listening = false
  /** Where every drawn object is now. */
  private places = new Map<string, { x: number; y: number; size: number }>()
  private lastSecond = -1
  private readonly calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  constructor(
    private readonly level: SceneData,
    private readonly images: Map<string, HTMLImageElement>,
    private readonly resolution: number,
    private readonly callbacks: SearchCallbacks,
  ) {
    super('search')
    this.round = new SearchRound(level.targets)
  }

  create() {
    for (const [key, image] of this.images) this.textures.addImage(key, image)
    this.makeLightTextures()
    this.renderer.on('losewebgl', () => this.callbacks.onPicture(true))
    this.renderer.on('restorewebgl', () => this.callbacks.onPicture(false))

    const { width, height } = SCENE
    this.cameras.main.setZoom(this.resolution).centerOn(width / 2, height / 2)
    this.add.image(width / 2, height / 2, 'room').setDisplaySize(width, height)

    for (const target of [...this.level.targets, ...this.level.decoys]) {
      if (target.painted) continue
      const sprite = this.add.image(target.x, target.y, target.id).setDisplaySize(target.size, target.size)
      // Slightly dimmed, so objects sit in the room instead of floating on top of it.
      sprite.setAngle(target.angle ?? 0).setTint(0xaebfd1)
      this.sprites.set(target.id, sprite)
      this.places.set(target.id, { x: target.x, y: target.y, size: target.size })
    }

    this.glow = this.add.image(this.level.light.x, this.level.light.y, 'light').setDisplaySize(520, 520).setTint(0x8cc4ff).setAlpha(0.28).setBlendMode('ADD')

    this.add.particles(0, 0, 'light', {
      x: { min: 0, max: width },
      y: { min: 0, max: height },
      lifespan: 7000,
      speedX: { min: -14, max: 6 },
      speedY: { min: -6, max: 8 },
      scale: { min: 0.012, max: 0.035 },
      alpha: { start: 0, end: 0.5, ease: 'Sine.easeInOut' },
      tint: 0xcfe4ff,
      frequency: 140,
      blendMode: 'ADD',
    })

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

    this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.aim(p.worldX, p.worldY))
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      const distance = Math.hypot(p.worldX - this.darkness.x, p.worldY - this.darkness.y)
      this.aim(p.worldX, p.worldY)
      this.crosshair.setVisible(false)
      // By touch, tapping a dark corner is how you point the torch, so it is not a mistake.
      const pointing = !this.clear && p.wasTouch && distance > TORCH_REACH
      if (pointing && !this.round.hit(p.worldX, p.worldY)) return
      this.tap(p.worldX, p.worldY)
    })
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

  freeze(frozen: boolean) {
    this.frozen = frozen
    this.held.clear()
  }

  hint(): boolean {
    if (this.frozen || this.seconds < this.hintReadyAt) return false
    const target = this.round.listed.find((t) => t !== null)
    if (!target) return false
    this.hintReadyAt = this.seconds + HINT_RECHARGE
    if (!this.clear) this.aim(target.x, target.y)
    const ring = this.add.circle(target.x, target.y, target.size).setStrokeStyle(6, 0xbfe2ff).setDepth(65).setScale(2.4)
    this.tweens.add({ targets: ring, scale: 0.8, duration: 550, yoyo: true, repeat: 1, onComplete: () => ring.destroy() })
    this.callbacks.onChange()
    return true
  }

  update() {
    if (this.frozen) return
    // Real elapsed time. Phaser's own delta slows down on weak phones.
    const elapsed = Math.min(this.game.loop.rawDelta, 250) / 1000
    this.seconds += elapsed

    for (const key of this.held) this.nudge(key, 420 * elapsed)
    if (this.clear && !this.calm) this.glow.setAlpha(0.26 + Math.sin(this.seconds * 9) * Math.sin(this.seconds * 2.3) * 0.05)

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
  }

  private aim(x: number, y: number) {
    if (this.frozen) return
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
        fontFamily: 'Georgia, serif', fontStyle: 'bold', fontSize: size, color, stroke: '#050a12', strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setDepth(80)
      .setResolution(this.resolution)
    this.tweens.add({ targets: label, y: label.y - 55, alpha: 0, delay: 350, duration: 650, onComplete: () => label.destroy() })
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
    if (this.level.blackout.kind === 'tidy') {
      this.tidyAt = clear ? Infinity : this.seconds + 1.5
      this.callbacks.onBlackout(!clear)
      return
    }
    this.clear = clear
    this.glow.setVisible(clear)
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

  private makeLightTextures() {
    const light = this.textures.createCanvas('light', 128, 128)!
    let gradient = light.context.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.35, 'rgba(255,255,255,.45)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    light.context.fillStyle = gradient
    light.context.fillRect(0, 0, 128, 128)
    light.refresh()

    // Drawn at twice the scene size, so it still covers the room with the torch in a corner.
    const { width, height } = SCENE
    const dark = this.textures.createCanvas('darkness', width, height)!
    const dust = this.level.blackout.kind === 'dust'
    const colour = dust ? '146,172,197' : '3,6,12'
    gradient = dark.context.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, dust ? 120 : 95)
    gradient.addColorStop(0, `rgba(${colour},0)`)
    gradient.addColorStop(0.6, `rgba(${colour},.25)`)
    gradient.addColorStop(1, `rgba(${colour},${dust ? 0.93 : 0.965})`)
    dark.context.fillStyle = gradient
    dark.context.fillRect(0, 0, width, height)
    dark.refresh()
  }
}
