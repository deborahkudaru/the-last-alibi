import Phaser from 'phaser'
import { objectSvg, svgUrl } from '../art/objects'
import type { SearchScene as SceneData } from '../levels/types'
import { objectUrl } from '../art/painted'
import { makeRelief, makeShadow, tintAt } from './relief'
import { SCENE, SearchScene, type SearchCallbacks } from './SearchScene'

async function loadImage(url: string) {
  const image = new Image()
  image.src = url
  await image.decode()
  return image
}

export async function createSearch(parent: HTMLElement, data: SceneData, callbacks: SearchCallbacks) {
  // Two screen pixels for each CSS pixel is sharp enough, and more would slow weak phones down.
  const density = Math.min(window.devicePixelRatio || 1, 2)
  const size = () => ({ width: Math.max(1, parent.clientWidth * density), height: Math.max(1, parent.clientHeight * density) })
  const height = () => size().height

  const images = new Map<string, HTMLImageElement | HTMLCanvasElement>()
  const tints = new Map<string, number>()
  const objects = [...data.targets, ...data.decoys].filter((t) => !t.painted)
  if (data.painting) {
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
    images.set('room-relief', makeRelief(room, 960, 540, 0.05))
    for (const { id, x, y, size } of objects) tints.set(id, tintAt(room, x / SCENE.width, y / SCENE.height, size / SCENE.width))
  } else {
    const scale = height() > SCENE.height * 1.15 ? 1.5 : 1
    await Promise.all([
      loadImage(svgUrl(data.art!(SCENE.width * scale, SCENE.height * scale))).then((image) => images.set('room', image)),
      ...objects.map((t) => loadImage(svgUrl(objectSvg(t.id, Math.ceil(t.size * scale * 1.6)))).then((image) => images.set(t.id, image))),
    ])
  }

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
