import Phaser from 'phaser'
import type { SearchScene as SceneData } from '../levels/types'
import { objectUrl } from '../art/painted'
import { loadImage, looseObjects } from '../art/warmUp'
import { makeRelief, makeShadow, tintAt } from './relief'
import { SCENE, SearchScene, type SearchCallbacks } from './SearchScene'

export async function createSearch(parent: HTMLElement, data: SceneData, callbacks: SearchCallbacks) {
  // Two screen pixels for each CSS pixel is sharp enough, and more would slow weak phones down.
  const density = Math.min(window.devicePixelRatio || 1, 2)
  const size = () => ({ width: Math.max(1, parent.clientWidth * density), height: Math.max(1, parent.clientHeight * density) })

  const images = new Map<string, HTMLImageElement | HTMLCanvasElement>()
  const tints = new Map<string, number>()
  const objects = looseObjects(data)
  const [room] = await Promise.all([
    loadImage(data.painting.url),
    ...objects.map(async ({ id, size: side }) => {
      const image = await loadImage(objectUrl(id))
      images.set(id, image)
      images.set(`${id}-relief`, makeRelief(image, 128, 128))
      images.set(`${id}-shadow`, makeShadow(image, Math.ceil(side / 4), Math.ceil(side / 4)))
    }),
  ])
  images.set('room', room)
  if (data.painting.shutters) images.set('shutters', await loadImage(data.painting.shutters.url))
  if (data.painting.screens) images.set('screens', await loadImage(data.painting.screens.url))
  if (data.painting.door) images.set('door', await loadImage(data.painting.door.url))
  images.set('room-relief', makeRelief(room, 960, 540, 0.05))
  for (const { id, x, y, size } of objects) tints.set(id, tintAt(room, x / SCENE.width, y / SCENE.height, size / SCENE.width))

  const scene = new SearchScene(data, images, density, tints, callbacks)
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
