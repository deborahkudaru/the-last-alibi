import Phaser from 'phaser'
import { objectSvg, svgUrl } from '../art/objects'
import type { SearchScene as SceneData } from '../levels/types'
import { makeRelief, makeShadow } from './relief'
import { SCENE, SearchScene, type SearchCallbacks } from './SearchScene'

async function loadImage(svg: string) {
  const image = new Image()
  image.src = svgUrl(svg)
  await image.decode()
  return image
}

export async function createSearch(parent: HTMLElement, data: SceneData, callbacks: SearchCallbacks) {
  // Two screen pixels for each CSS pixel is sharp enough, and more would slow weak phones down.
  const density = Math.min(window.devicePixelRatio || 1, 2)
  const size = () => ({ width: Math.max(1, parent.clientWidth * density), height: Math.max(1, parent.clientHeight * density) })
  // Draw the room at a higher resolution on screens big enough to show the difference.
  const scale = size().height > SCENE.height * 1.15 ? 1.5 : 1
  const width = SCENE.width * scale
  const height = SCENE.height * scale

  const images = new Map<string, HTMLImageElement | HTMLCanvasElement>()
  const layers = data.layers?.(width, height)
  const rooms = layers ? Object.entries(layers) : [['room', data.art(width, height)] as const]
  await Promise.all([
    ...rooms.map(async ([key, svg]) => {
      const image = await loadImage(svg)
      images.set(key, image)
      if (!layers || key === 'outside') return
      images.set(`${key}-relief`, makeRelief(image, SCENE.width, SCENE.height, key === 'wall' ? 0.34 : 0.14))
      if (key !== 'wall') images.set(`${key}-shadow`, makeShadow(image, SCENE.width / 5, SCENE.height / 5))
    }),
    ...[...data.targets, ...data.decoys].filter((t) => !t.painted).map(async (t) => {
      const image = await loadImage(objectSvg(t.id, Math.ceil(t.size * scale * 1.6)))
      images.set(t.id, image)
      if (!layers) return
      const side = Math.ceil(t.size * 1.3)
      images.set(`${t.id}-relief`, makeRelief(image, side, side, 0.05))
      images.set(`${t.id}-shadow`, makeShadow(image, Math.ceil(side / 5), Math.ceil(side / 5)))
    }),
  ])

  const scene = new SearchScene(data, images, density, callbacks)
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#04070d',
    banner: false,
    audio: { noAudio: true }, // sound is handled in src/audio
    scale: { mode: Phaser.Scale.NONE, ...size(), zoom: 1 / density },
    scene,
  })
  const resizer = new ResizeObserver(() => {
    const { width, height } = size()
    if (game.isBooted && (game.scale.width !== width || game.scale.height !== height)) game.scale.resize(width, height)
  })
  resizer.observe(parent)
  return {
    scene,
    destroy: () => {
      resizer.disconnect()
      game.destroy(true)
    },
  }
}

export type SearchHandle = Awaited<ReturnType<typeof createSearch>>
