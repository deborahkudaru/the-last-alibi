import type Phaser from 'phaser'

/** How far a shadow is thrown, as a share of its distance from the torch. */
const THROW = 0.04
const TORCH = { colour: 0xfff1d8, radius: 330, height: 130, lit: 0.22, dark: 1.7 }
const MATCH = { colour: 0xffb060, seconds: 6.5 }
const POWER = {
  on: { ambient: 0.92, lamp: 0.3, moon: 0, shadow: 0.5, dust: 0.3, party: 0, eye: 0 },
  off: { ambient: 0.085, lamp: 0, moon: 0.4, shadow: 0.8, dust: 0.75, party: 0, eye: 0 },
  party: { ambient: 0.15, lamp: 0, moon: 0.2, shadow: 0.7, dust: 0.6, party: 2.1, eye: 0 },
  shut: { ambient: 0.13, lamp: 0, moon: 0, shadow: 0.7, dust: 0.5, party: 0, eye: 2.4 },
  alarm: { ambient: 0.1, lamp: 0, moon: 0, shadow: 0.8, dust: 0.4, party: 0, eye: 0 },
  screens: { ambient: 0.34, lamp: 0.1, moon: 0, shadow: 0.9, dust: 0.3, party: 0, eye: 0 },
  beams: { ambient: 0.1, lamp: 0, moon: 0, shadow: 0.9, dust: 0.6, party: 0, eye: 0 },
  lies: { ambient: 0.34, lamp: 0.5, moon: 0.2, shadow: 0.8, dust: 0.6, party: 0, eye: 0 },
  corner: { ambient: 0.1, lamp: 0, moon: 0.15, shadow: 0.7, dust: 0.4, party: 0, eye: 0 },
}
/** Pink, violet and blue. They turn slowly, because fast lights are unsafe for some players. */
const PARTY = { colours: [0xff2f9a, 0x8a4dff, 0x23b8ff], radius: 380 }
/** The house looking around: from one wall to the other and back, in this many seconds. */
const EYE = { colour: 0x58b4ff, radius: 330, across: 11 }
/** The one part of the room that the house keeps lit. */
const CORNER = { colour: 0xd3e8ff, radius: 430, lit: 2.1, seconds: 8 }
/** The same light, when somebody else is moving it. */
const LIE = { colour: 0x4fb0ff, radius: 250, lit: 2.6, seconds: 4.6 }
/** The alarm: this many seconds from dark to red. Never faster, because flashing red is unsafe for some players. */
const ALARM = { colour: 0xff3a2e, radius: 520, seconds: 1.7 }
/** The light of the screens, which swells and sinks. Slowly, because flashing is unsafe for some players. */
const GLARE = { low: 0.3, high: 0.85, seconds: 4, apart: 340 }
/** The lamps of a car with an old battery: they sink and recover, slowly. The pool is their light on the floor in front of it. */
const HEADLAMPS = { colour: 0xffcf8c, radius: 300, lit: 1.5, pool: { radius: 560, lit: 1.5, ahead: 215 }, low: 0.45, seconds: 3.6 }
const ROLL = 1500 // milliseconds
const SHUTTER = { fall: 520, apart: 430 } // milliseconds
const DEPTH = { room: 0, shutters: 1, shadow: 4, dust: 8, glare: 9, frame: 40, vignette: 41 }

/** Objects from the list go above their own shadows. */
export const OBJECT_DEPTH = 5

/** A painted room. The lamp, the moon and the player's torch are real lights on top of the painted ones. */
export class LitRoom {
  private readonly torch: Phaser.GameObjects.Light
  private readonly lamp: Phaser.GameObjects.Light
  private readonly moon?: Phaser.GameObjects.Light
  private readonly frame: Phaser.GameObjects.Image[]
  private readonly dust: Phaser.GameObjects.Particles.ParticleEmitter
  private readonly shadows = new Map<string, { image: Phaser.GameObjects.Image; x: number; y: number }>()
  private readonly level = { ...POWER.on }
  private time = 0
  /** How much of the match is left. A torch does not burn down. */
  private readonly flame = { left: 1 }
  private burning = false
  private beams: Phaser.GameObjects.Light[] = []
  private eye?: Phaser.GameObjects.Light
  /** What the house lights when it saves power, and how much of that light is on. */
  private spot?: Phaser.GameObjects.Light
  private readonly saving = { lit: 0, torch: 1 }
  /** The lamps of the alarm, how red the room is now, and how much of the alarm is on at all. */
  private sirens: Phaser.GameObjects.Light[] = []
  private readonly alert = { red: 0, on: 0 }
  /** The screens on the wall, and the haze of light in front of them. */
  private readonly screens: Phaser.GameObjects.Image[] = []
  private glare?: Phaser.GameObjects.Image
  private readonly shutters: { image: Phaser.GameObjects.Image; left: number; width: number; down: number }[] = []
  /** A rolling door, and how far down it is. */
  private readonly door?: { image: Phaser.GameObjects.Image; box: [number, number, number, number]; down: number }
  private readonly headlamps: Phaser.GameObjects.Light[] = []
  /** How much is left in the battery, and how much of the light is on at all. */
  private readonly battery = { left: 1, on: 0 }
  /** Where the torch points, and where it is on its way there. */
  private readonly target: { x: number; y: number }

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly size: { width: number; height: number },
    light: { x: number; y: number },
    { moon, lamp = 0xffc878, shutters, screens, door, headlamps = [] }: { moon?: { x: number; y: number }; lamp?: number; shutters?: { panes: [number, number][] }; screens?: { panes: [number, number, number, number][] }; door?: { box: [number, number, number, number] }; headlamps?: [number, number][] },
    private readonly calm: boolean,
  ) {
    const { width, height } = size
    scene.add.image(width / 2, height / 2, 'room').setDisplaySize(width, height).setDepth(DEPTH.room).setLighting(true)

    scene.lights.enable()
    this.lamp = scene.lights.addLight(light.x, light.y, 420, lamp, POWER.on.lamp)
    if (moon) this.moon = scene.lights.addLight(moon.x, moon.y, 380, 0x8fb8ff, 0)
    this.torch = scene.lights.addLight(light.x, light.y, TORCH.radius, TORCH.colour, TORCH.lit)
    this.target = { x: light.x, y: light.y }

    for (const [left, right] of shutters?.panes ?? []) {
      const image = scene.add.image(width / 2, height / 2, 'shutters').setDisplaySize(width, height).setDepth(DEPTH.shutters).setLighting(true)
      this.shutters.push({ image, left, width: right - left, down: 0 })
    }

    for (const [left, top, right, bottom] of screens?.panes ?? []) {
      // Not lit by anything. They are the light.
      this.screens.push(scene.add.image(width / 2, height / 2, 'screens').setDisplaySize(width, height).setCrop(left, top, right - left, bottom - top).setDepth(DEPTH.shutters).setAlpha(0))
    }

    if (door) this.door = { image: scene.add.image(width / 2, height / 2, 'door').setDisplaySize(width, height).setDepth(DEPTH.shutters).setLighting(true), box: door.box, down: 0 }
    for (const [x, y] of headlamps) this.headlamps.push(scene.lights.addLight(x, y, HEADLAMPS.radius, HEADLAMPS.colour, 0))
    if (headlamps.length) {
      const middle = headlamps.reduce((sum, [x]) => sum + x, 0) / headlamps.length
      this.headlamps.push(scene.lights.addLight(middle + 60, headlamps[0]![1] + HEADLAMPS.pool.ahead, HEADLAMPS.pool.radius, HEADLAMPS.colour, 0))
    }

    this.makeTextures()
    this.dust = scene.add
      .particles(0, 0, 'light', {
        x: { min: -190, max: 190 },
        y: { min: -190, max: 190 },
        lifespan: 4200,
        speedX: { min: -16, max: 8 },
        speedY: { min: -10, max: 6 },
        scale: { min: 0.01, max: 0.04 },
        alpha: { start: 0, end: 0.8, ease: (t: number) => Math.sin(t * Math.PI) },
        tint: 0xffe9c9,
        frequency: 45,
        blendMode: 'ADD',
      })
      .setDepth(DEPTH.dust)

    // The player stands in the doorway, which also covers what is beside the room on a wide screen.
    this.frame = [0, width].map((x, side) =>
      scene.add.image(x, height / 2, 'doorframe').setDisplaySize(900, height * 1.1).setOrigin(side ? 0.02 : 0.98, 0.5).setFlipX(side === 1).setDepth(DEPTH.frame),
    )
    scene.add.image(width / 2, height / 2, 'vignette').setDisplaySize(width, height).setDepth(DEPTH.vignette)
    this.update(0)
  }

  /** Lights an object, and lets it throw a shadow. */
  add(id: string, sprite: Phaser.GameObjects.Image) {
    sprite.setLighting(true).setDepth(OBJECT_DEPTH)
    const image = this.scene.add.image(sprite.x, sprite.y, `${id}-shadow`).setAngle(sprite.angle).setDepth(DEPTH.shadow)
    image.setDisplaySize(sprite.displayWidth * 1.06, sprite.displayHeight * 1.06)
    this.shadows.set(id, { image, x: sprite.x, y: sprite.y + sprite.displayHeight * 0.05 })
  }

  remove(id: string) {
    this.shadows.get(id)?.image.destroy()
    this.shadows.delete(id)
  }

  aim(x: number, y: number) {
    this.target.x = x
    this.target.y = y
  }

  setPower(on: boolean) {
    this.scene.tweens.killTweensOf(this.level)
    this.scene.tweens.add({ targets: this.level, ...POWER[on ? 'on' : 'off'], duration: this.calm ? 300 : 900, ease: 'Sine.easeInOut' })
  }

  /** The bulb slowly dims and recovers. Never quickly, because fast flashing is unsafe for some players. */
  flicker(on: boolean) {
    if (this.calm || !on) return this.setPower(!on)
    this.scene.tweens.killTweensOf(this.level)
    this.scene.tweens.add({ targets: this.level, ...POWER.off, duration: 900, hold: 1500, repeatDelay: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
  }

  /** The light is off, and one match after another burns down. */
  match(on: boolean, onStrike: () => void) {
    this.burning = on
    this.torch.setColor(on ? MATCH.colour : TORCH.colour)
    this.scene.tweens.killTweensOf(this.flame)
    this.flame.left = 1
    this.setPower(!on)
    if (!on) return
    onStrike()
    if (!this.calm) this.scene.tweens.add({ targets: this.flame, left: 0.12, duration: MATCH.seconds * 1000, ease: 'Quad.easeIn', repeatDelay: 300, repeat: -1, onRepeat: onStrike })
  }

  /** The lamp is off, and only the party lights from the hall come through. */
  party(on: boolean) {
    if (!this.beams.length) this.beams = PARTY.colours.map((colour) => this.scene.lights.addLight(0, 0, PARTY.radius, colour, 0))
    this.scene.tweens.killTweensOf(this.level)
    this.scene.tweens.add({ targets: this.level, ...POWER[on ? 'party' : 'on'], duration: this.calm ? 300 : 900, ease: 'Sine.easeInOut' })
  }

  /** Steel comes down over one window after another, and only the light of the house is left. */
  shut(on: boolean, onEach: () => void) {
    this.eye ??= this.scene.lights.addLight(0, this.size.height * 0.3, EYE.radius, EYE.colour, 0)
    this.scene.tweens.killTweensOf([this.level, ...this.shutters])
    for (const [i, shutter] of this.shutters.entries()) {
      this.scene.tweens.add({ targets: shutter, down: on ? 1 : 0, delay: this.calm ? 0 : i * SHUTTER.apart, duration: this.calm ? 1 : SHUTTER.fall, ease: 'Quad.easeIn', onStart: () => !this.calm && onEach() })
    }
    const wait = on && !this.calm ? this.shutters.length * SHUTTER.apart : 0
    this.scene.tweens.add({ targets: this.level, ...POWER[on ? 'shut' : 'on'], delay: wait, duration: this.calm ? 300 : 900, ease: 'Sine.easeInOut' })
  }

  /** The door rolls down, the lamp goes, and the car lights what is in front of it. */
  lightTheCar(on: boolean, torch: number) {
    const { tweens } = this.scene
    tweens.killTweensOf([this.level, this.battery, this.saving, ...(this.door ? [this.door] : [])])
    const wait = on && !this.calm ? ROLL : 0
    if (this.door) tweens.add({ targets: this.door, down: on ? 1 : 0, duration: this.calm ? 1 : ROLL, ease: on ? 'Bounce.easeOut' : 'Sine.easeInOut' })
    tweens.add({ targets: this.level, ...POWER[on ? 'beams' : 'on'], delay: wait, duration: this.calm ? 300 : 900, ease: 'Sine.easeInOut' })
    tweens.add({ targets: this.saving, torch: on ? torch : 1, delay: wait, duration: 900 })
    tweens.add({ targets: this.battery, on: on ? 1 : 0, delay: wait, duration: 900 })
    this.battery.left = 1
    if (on && !this.calm) tweens.add({ targets: this.battery, left: HEADLAMPS.low, delay: wait + 900, duration: HEADLAMPS.seconds * 1000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
  }

  /** The room turns red and dark, red and dark. */
  alarm(on: boolean, onPulse: () => void) {
    const { tweens, lights } = this.scene
    if (!this.sirens.length) this.sirens = [0.24, 0.76].map((x) => lights.addLight(this.size.width * x, this.size.height * 0.24, ALARM.radius, ALARM.colour, 0))
    tweens.killTweensOf([this.level, this.alert])
    tweens.add({ targets: this.level, ...POWER[on ? 'alarm' : 'on'], duration: this.calm ? 300 : 900, ease: 'Sine.easeInOut' })
    tweens.add({ targets: this.alert, on: on ? 1 : 0, duration: 700 })
    if (!on) return
    onPulse()
    this.alert.red = this.calm ? 0.6 : 0
    if (!this.calm) tweens.add({ targets: this.alert, red: 1, duration: ALARM.seconds * 1000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onRepeat: onPulse })
  }

  /** Every screen comes on, one after another, and their light washes out whatever is near them. */
  play(on: boolean, onSpeech: () => void) {
    const { tweens } = this.scene
    this.glare ??= this.scene.add.image(this.size.width * 0.52, this.size.height * 0.36, 'light').setDisplaySize(this.size.width * 1.15, this.size.height * 1.35).setTint(0x9fd2ff).setBlendMode('ADD').setDepth(DEPTH.glare).setAlpha(0)
    tweens.killTweensOf([this.level, this.glare, ...this.screens])
    tweens.add({ targets: this.level, ...POWER[on ? 'screens' : 'on'], duration: this.calm ? 300 : 900, ease: 'Sine.easeInOut' })
    for (const [i, screen] of this.screens.entries()) tweens.add({ targets: screen, alpha: on ? 1 : 0, delay: on && !this.calm ? i * GLARE.apart : 0, duration: 260 })
    if (!on) return tweens.add({ targets: this.glare, alpha: 0, duration: 600 })
    tweens.add({
      targets: this.glare, alpha: GLARE.low, delay: this.calm ? 0 : GLARE.apart * this.screens.length, duration: 900,
      onComplete: () => {
        onSpeech()
        tweens.add({ targets: this.glare, alpha: this.calm ? GLARE.low : GLARE.high, duration: GLARE.seconds * 1000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onRepeat: onSpeech })
      },
    })
  }

  /** Only one part of the room is lit. That light fades out, and comes back somewhere else. The torch is weaker meanwhile. */
  corners(on: boolean, torch: number, where: () => { x: number; y: number }, onEach: () => void) {
    const { tweens } = this.scene
    this.spot ??= this.scene.lights.addLight(0, 0, CORNER.radius, CORNER.colour, 0)
    tweens.killTweensOf([this.level, this.saving])
    tweens.add({ targets: this.level, ...POWER[on ? 'corner' : 'on'], duration: this.calm ? 300 : 900, ease: 'Sine.easeInOut' })
    tweens.add({ targets: this.saving, torch: on ? torch : 1, ...(on ? {} : { lit: 0 }), duration: 900 })
    if (!on) return
    const move = () => {
      const { x, y } = where()
      this.spot!.setPosition(x, y)
      onEach()
    }
    move()
    tweens.add({ targets: this.saving, lit: 1, duration: 800, hold: CORNER.seconds * 1000, repeatDelay: 250, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onRepeat: move })
  }

  /** The lamp burns low. A blue light goes from one thing to another, and it is never what the player needs. */
  lies(on: boolean, where: () => { x: number; y: number }, onEach: () => void) {
    const { tweens } = this.scene
    this.spot ??= this.scene.lights.addLight(0, 0, LIE.radius, LIE.colour, 0)
    tweens.killTweensOf([this.level, this.saving])
    tweens.add({ targets: this.level, ...POWER[on ? 'lies' : 'on'], duration: this.calm ? 300 : 900, ease: 'Sine.easeInOut' })
    if (!on) return tweens.add({ targets: this.saving, lit: 0, duration: 500 })
    const move = () => {
      const { x, y } = where()
      this.spot!.setPosition(x, y)
      onEach()
    }
    move()
    tweens.add({ targets: this.saving, lit: LIE.lit / CORNER.lit, duration: 500, hold: LIE.seconds * 1000, repeatDelay: 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onRepeat: move })
  }

  update(elapsed: number) {
    this.time += elapsed
    const { torch, target, level } = this
    // The hand holding the torch is a little behind the eye.
    const follow = this.calm || elapsed === 0 ? 1 : 1 - Math.exp(-elapsed * 13)
    torch.x += (target.x - torch.x) * follow
    torch.y += (target.y - torch.y) * follow

    const { ambient } = level
    const dark = (POWER.on.ambient - ambient) / (POWER.on.ambient - POWER.off.ambient)
    // Without the lamp, what is left of the light is the blue of the night.
    const red = this.alert.red * this.alert.on
    this.scene.lights.ambientColor.set(ambient * (1 - dark * 0.25) + red * 0.42, ambient + red * 0.05, ambient * (1 + dark * 0.45 * (1 - red)) + red * 0.05)
    for (const siren of this.sirens) {
      siren.intensity = red * 1.5
      siren.z = TORCH.height * this.scene.cameras.main.zoom
    }
    this.lamp.intensity = level.lamp * (this.calm ? 1 : 1 + Math.sin(this.time * 9) * Math.sin(this.time * 2.3) * 0.3)
    if (this.moon) this.moon.intensity = level.moon
    // A match trembles, and there is less of it all the time.
    const flame = this.burning ? this.flame.left * (this.calm ? 1 : 1 + Math.sin(this.time * 17) * Math.sin(this.time * 5.3) * 0.12) : 1
    torch.intensity = (TORCH.lit + (TORCH.dark - TORCH.lit) * dark) * flame * this.saving.torch
    torch.radius = TORCH.radius * (this.burning ? 0.55 + flame * 0.4 : 1)
    // The engine measures the height of a light in screen pixels.
    torch.z = this.lamp.z = TORCH.height * this.scene.cameras.main.zoom
    if (this.moon) this.moon.z = torch.z
    for (const [i, beam] of this.beams.entries()) {
      const turn = (this.calm ? 0 : this.time * 0.45) + i * 2.1
      beam.setPosition(this.size.width * (0.5 + 0.42 * Math.sin(turn)), this.size.height * (0.5 + 0.3 * Math.sin(turn * 0.7 + i)))
      beam.intensity = level.party
      beam.z = torch.z
    }

    if (this.eye) {
      this.eye.x = this.size.width * (0.5 - 0.48 * Math.cos(this.calm ? 1 : (this.time / EYE.across) * Math.PI))
      this.eye.intensity = level.eye
      this.eye.z = torch.z
    }
    if (this.spot) {
      this.spot.intensity = CORNER.lit * this.saving.lit
      this.spot.z = torch.z
    }
    for (const [i, beam] of this.headlamps.entries()) {
      beam.intensity = this.battery.on * this.battery.left * (i === this.headlamps.length - 1 ? HEADLAMPS.pool.lit : HEADLAMPS.lit)
      beam.z = torch.z
    }
    if (this.door) {
      const { image, box: [left, top, right, bottom], down } = this.door
      const up = (1 - down) * (bottom - top)
      image.setY(this.size.height / 2 - up).setCrop(left, top + up, right - left, bottom - top - up).setVisible(down > 0.01)
    }
    for (const { image, left, width, down } of this.shutters) image.setCrop(left, 0, width, this.size.height * 0.52 * down)

    for (const { image, x, y } of this.shadows.values()) {
      image.setPosition(x + (x - torch.x) * THROW, y + (y - torch.y) * THROW).setAlpha(level.shadow)
    }
    this.dust.setPosition(torch.x, torch.y).setAlpha(level.dust)

    if (this.calm) return
    const lean = (torch.x - this.size.width / 2) / this.size.width
    this.frame[0]!.x = -lean * 18
    this.frame[1]!.x = this.size.width - lean * 18
  }

  private makeTextures() {
    const { textures } = this.scene
    const frame = textures.createCanvas('doorframe', 450, 128)!
    const wood = frame.context.createLinearGradient(0, 0, 450, 0)
    wood.addColorStop(0, '#020306')
    wood.addColorStop(0.86, '#020306')
    wood.addColorStop(0.94, '#070a10')
    wood.addColorStop(0.975, '#020306')
    wood.addColorStop(1, 'rgba(4,7,13,0)')
    frame.context.fillStyle = wood
    frame.context.fillRect(0, 0, 450, 128)
    frame.refresh()

    const vignette = textures.createCanvas('vignette', 320, 180)!
    const edge = vignette.context.createRadialGradient(160, 92, 90, 160, 92, 200)
    edge.addColorStop(0, 'rgba(4,7,13,0)')
    edge.addColorStop(1, 'rgba(4,7,13,.55)')
    vignette.context.fillStyle = edge
    vignette.context.fillRect(0, 0, 320, 180)
    vignette.refresh()
  }
}
