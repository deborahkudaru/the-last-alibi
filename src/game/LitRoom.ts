import type Phaser from 'phaser'

/** How far a shadow is thrown, as a share of its distance from the torch. */
const THROW = { middle: 0.028, near: 0.045 }
const TORCH = { radius: 330, height: 130, lit: 0.4, dark: 2.1 }
const POWER = {
  on: { ambient: 0.76, lamp: 0.5, shadow: 0.42, beam: 0.1, dust: 0.3 },
  off: { ambient: 0.07, lamp: 0, shadow: 0.85, beam: 0.17, dust: 0.75 },
}
const DEPTH = { outside: -2, wall: -1, middleShadow: 0, middle: 1, nearShadow: 2, near: 3, objectShadow: 4, beam: 7, dust: 8, frame: 40, vignette: 41 }

/** Objects from the list go above the near layer and their own shadows. */
export const OBJECT_DEPTH = 5

/** A room in layers. The lamp, the moon and the player's torch are real lights, and the layers throw shadows on each other. */
export class LitRoom {
  private readonly torch: Phaser.GameObjects.Light
  private readonly lamp: Phaser.GameObjects.Light
  private readonly moon: Phaser.GameObjects.Light
  private readonly outside: Phaser.GameObjects.Image
  private readonly frame: Phaser.GameObjects.Image[]
  private readonly beam: Phaser.GameObjects.Image
  private readonly dust: Phaser.GameObjects.Particles.ParticleEmitter
  /** Every shadow, with the thing that throws it. A layer throws one shadow for everything in it. */
  private readonly shadows = new Map<string, { image: Phaser.GameObjects.Image; x: number; y: number; scale: [number, number]; reach: number }>()
  private readonly level = { ...POWER.on }
  private time = 0
  /** Where the torch points, and where it is on its way there. */
  private readonly target: { x: number; y: number }

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly size: { width: number; height: number },
    light: { x: number; y: number },
    private readonly calm: boolean,
  ) {
    const { width, height } = size
    const middle = { x: width / 2, y: height / 2 }
    const layer = (key: string, depth: number) =>
      scene.add.image(middle.x, middle.y, key).setDisplaySize(width, height).setDepth(depth).setLighting(true)

    this.outside = layer('outside', DEPTH.outside).setLighting(false)
    layer('wall', DEPTH.wall)
    this.throwShadow('middle', middle.x, middle.y, width, height, 0, THROW.middle, DEPTH.middleShadow)
    layer('middle', DEPTH.middle)
    this.throwShadow('near', middle.x, middle.y, width, height, 0, THROW.near, DEPTH.nearShadow)
    layer('near', DEPTH.near)

    scene.lights.enable()
    this.lamp = scene.lights.addLight(light.x, light.y - 10, 760, 0xb8d6ff, POWER.on.lamp, 120)
    this.moon = scene.lights.addLight(590, 330, 520, 0x7fa9e8, 0.3, 160)
    this.torch = scene.lights.addLight(light.x, light.y, TORCH.radius, 0xf2f6ff, TORCH.lit, TORCH.height)
    this.target = { x: light.x, y: light.y }

    this.makeTextures()
    this.beam = scene.add.image(0, 0, 'moonbeam').setOrigin(0).setDisplaySize(width, height).setDepth(DEPTH.beam).setBlendMode('ADD')
    this.dust = scene.add
      .particles(0, 0, 'light', {
        x: { min: -190, max: 190 },
        y: { min: -190, max: 190 },
        lifespan: 4200,
        speedX: { min: -16, max: 8 },
        speedY: { min: -10, max: 6 },
        scale: { min: 0.01, max: 0.04 },
        alpha: { start: 0, end: 0.8, ease: (t: number) => Math.sin(t * Math.PI) },
        tint: 0xdcebff,
        frequency: 45,
        blendMode: 'ADD',
      })
      .setDepth(DEPTH.dust)

    // The player stands in the doorway, which also covers what is beside the room on a wide screen.
    this.frame = [0, width].map((x, side) =>
      scene.add.image(x, middle.y, 'doorframe').setDisplaySize(900, height * 1.1).setOrigin(873 / 900, 0.5).setFlipX(side === 1).setDepth(DEPTH.frame),
    )
    this.frame[1]!.setOrigin(27 / 900, 0.5)
    scene.add.image(middle.x, middle.y, 'vignette').setDisplaySize(width, height).setDepth(DEPTH.vignette)
    this.update(0)
  }

  /** Lights an object, and lets it throw a shadow. */
  add(id: string, sprite: Phaser.GameObjects.Image) {
    sprite.setLighting(true).setDepth(OBJECT_DEPTH)
    this.throwShadow(id, sprite.x, sprite.y, sprite.displayWidth, sprite.displayHeight, sprite.angle, THROW.near, DEPTH.objectShadow)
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

  update(elapsed: number) {
    this.time += elapsed
    const { torch, target, level } = this
    // The hand holding the torch is a little behind the eye.
    const follow = this.calm || elapsed === 0 ? 1 : 1 - Math.exp(-elapsed * 13)
    torch.x += (target.x - torch.x) * follow
    torch.y += (target.y - torch.y) * follow

    const { ambient } = level
    this.scene.lights.ambientColor.set(ambient * 0.9, ambient, ambient * 1.16)
    const flicker = this.calm ? 1 : 1 + Math.sin(this.time * 9) * Math.sin(this.time * 2.3) * 0.08
    this.lamp.intensity = level.lamp * flicker
    const dark = (POWER.on.ambient - ambient) / (POWER.on.ambient - POWER.off.ambient)
    torch.intensity = TORCH.lit + (TORCH.dark - TORCH.lit) * dark
    // The engine measures the height of a light in screen pixels.
    const zoom = this.scene.cameras.main.zoom
    torch.z = TORCH.height * zoom
    this.lamp.z = 120 * zoom
    this.moon.z = 160 * zoom

    for (const { image, x, y, scale, reach } of this.shadows.values()) {
      image.setPosition(x + (x - torch.x) * reach, y + (y - torch.y) * reach).setScale(scale[0] * (1 + reach), scale[1] * (1 + reach)).setAlpha(level.shadow)
    }
    this.beam.setAlpha(level.beam * (this.calm ? 1 : 1 + Math.sin(this.time * 0.6) * 0.2))
    this.dust.setPosition(torch.x, torch.y).setAlpha(level.dust)

    if (this.calm) return
    const lean = (torch.x - this.size.width / 2) / this.size.width
    this.outside.x = this.size.width / 2 + lean * 26
    this.frame[0]!.x = -lean * 22
    this.frame[1]!.x = this.size.width - lean * 22
  }

  private throwShadow(id: string, x: number, y: number, width: number, height: number, angle: number, reach: number, depth: number) {
    const image = this.scene.add.image(x, y, `${id}-shadow`).setDisplaySize(width, height).setAngle(angle).setDepth(depth)
    this.shadows.set(id, { image, x, y, scale: [image.scaleX, image.scaleY], reach })
  }

  private makeTextures() {
    const { textures } = this.scene

    // Moonlight through the louvres, falling across the room.
    const beam = textures.createCanvas('moonbeam', 640, 360)!
    const { context } = beam
    context.scale(0.5, 0.5)
    for (let i = 0; i < 4; i++) {
      const x = 440 + i * 62
      const light = context.createLinearGradient(x, 110, x - 190, 700)
      light.addColorStop(0, 'rgba(170,210,255,.95)')
      light.addColorStop(0.5, 'rgba(140,185,245,.4)')
      light.addColorStop(1, 'rgba(120,165,235,0)')
      context.fillStyle = light
      // Drawn a few times, each a little wider, for soft edges.
      for (let soft = 0; soft < 5; soft++) {
        context.globalAlpha = 0.2
        context.beginPath()
        context.moveTo(x - soft * 3, 96)
        context.lineTo(x + 44 + soft * 3, 96)
        context.lineTo(x - 120 + soft * 14, 720)
        context.lineTo(x - 260 - soft * 14, 720)
        context.fill()
      }
    }
    beam.refresh()

    const frame = textures.createCanvas('doorframe', 450, 128)!
    const wood = frame.context.createLinearGradient(0, 0, 450, 0)
    wood.addColorStop(0, '#04070d')
    wood.addColorStop(0.86, '#060b13')
    wood.addColorStop(0.93, '#0d1522')
    wood.addColorStop(0.965, '#04070d')
    wood.addColorStop(1, 'rgba(4,7,13,0)')
    frame.context.fillStyle = wood
    frame.context.fillRect(0, 0, 450, 128)
    frame.refresh()

    const vignette = textures.createCanvas('vignette', 320, 180)!
    const edge = vignette.context.createRadialGradient(160, 92, 70, 160, 92, 190)
    edge.addColorStop(0, 'rgba(4,7,13,0)')
    edge.addColorStop(1, 'rgba(4,7,13,.5)')
    vignette.context.fillStyle = edge
    vignette.context.fillRect(0, 0, 320, 180)
    vignette.refresh()
  }
}
