import Phaser from 'phaser'
import { objectSvg, svgUrl } from '../art/objects'
import type { SearchScene as SceneData } from '../levels/types'
import { SCENE, SearchScene, type SearchCallbacks } from './SearchScene'

async function loadImage(svg: string) {
  const image = new Image()
  image.src = svgUrl(svg)
  await image.decode()
  return image
}

export async function createSearch(parent: HTMLElement, data: SceneData, callbacks: SearchCallbacks) {
  // Draw at a higher resolution on screens big enough to show the difference.
  const scale = window.innerWidth * window.devicePixelRatio > 1500 ? 1.5 : 1
  const width = SCENE.width * scale
  const height = SCENE.height * scale

  const images = new Map<string, HTMLImageElement>()
  await Promise.all([
    loadImage(data.art(width, height)).then((image) => images.set('room', image)),
    ...[...data.targets, ...data.decoys].filter((t) => !t.painted).map((t) =>
      loadImage(objectSvg(t.id, Math.ceil(t.size * scale * 1.3))).then((image) => images.set(t.id, image)),
    ),
  ])

  const scene = new SearchScene(data, images, scale, callbacks)
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width,
    height,
    backgroundColor: '#0d0906',
    banner: false,
    audio: { noAudio: true }, // sound is handled in src/audio
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene,
  })
  return { scene, destroy: () => game.destroy(true) }
}

export type SearchHandle = Awaited<ReturnType<typeof createSearch>>
