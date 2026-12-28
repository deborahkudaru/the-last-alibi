import type Phaser from 'phaser'

/** How far a shadow is thrown, as a share of its distance from the torch. */
const THROW = 0.04
const TORCH = { colour: 0xfff1d8, radius: 330, height: 130, lit: 0.22, dark: 1.7 }
const MATCH = { colour: 0xffb060, seconds: 6.5 }
const POWER = {
  on: { ambient: 0.92, lamp: 0.3, moon: 0, shadow: 0.5, dust: 0.3, party: 0 },
  off: { ambient: 0.085, lamp: 0, moon: 0.4, shadow: 0.8, dust: 0.75, party: 0 },
  party: { ambient: 0.15, lamp: 0, moon: 0.2, shadow: 0.7, dust: 0.6, party: 2.1 },
}
/** Pink, violet and blue. They turn slowly, because fast lights are unsafe for some players. */
const PARTY = { colours: [0xff2f9a, 0x8a4dff, 0x23b8ff], radius: 380 }
const DEPTH = { room: 0, shadow: 4, dust: 8, frame: 40, vignette: 41 }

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
  /** Where the torch points, and where it is on its way there. */
  private readonly target: { x: number; y: number }

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly size: { width: number; height: number },
    light: { x: number; y: number },
    { moon, lamp = 0xffc878 }: { moon?: { x: number; y: number }; lamp?: number },
    private readonly calm: boolean,
  ) {
    const { width, height } = size
    scene.add.image(width / 2, height / 2, 'room').setDisplaySize(width, height).setDepth(DEPTH.room).setLighting(true)

    scene.lights.enable()
    this.lamp = scene.lights.addLight(light.x, light.y, 420, lamp, POWER.on.lamp)
    if (moon) this.moon = scene.lights.addLight(moon.x, moon.y, 380, 0x8fb8ff, 0)
    this.torch = scene.lights.addLight(light.x, light.y, TORCH.radius, TORCH.colour, TORCH.lit)
    this.target = { x: light.x, y: light.y }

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
    this.scene.lights.ambientColor.set(ambient * (1 - dark * 0.25), ambient, ambient * (1 + dark * 0.45))
    this.lamp.intensity = level.lamp * (this.calm ? 1 : 1 + Math.sin(this.time * 9) * Math.sin(this.time * 2.3) * 0.3)
    if (this.moon) this.moon.intensity = level.moon
    // A match trembles, and there is less of it all the time.
    const flame = this.burning ? this.flame.left * (this.calm ? 1 : 1 + Math.sin(this.time * 17) * Math.sin(this.time * 5.3) * 0.12) : 1
    torch.intensity = (TORCH.lit + (TORCH.dark - TORCH.lit) * dark) * flame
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
