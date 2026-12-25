import type { Level, SearchScene } from '../levels/types'
import { MOODS, objectUrl, paintedPerson, paintedRoom } from './painted'

/** Pictures that are here or on the way, so nothing is fetched twice. */
const pictures = new Map<string, Promise<HTMLImageElement>>()

async function fetchImage(url: string) {
  const image = new Image()
  // Browsers hold ordinary pictures back. Without this a room takes about five times as long.
  image.fetchPriority = 'high'
  image.src = url
  await image.decode()
  return image
}

/** One dropped connection is not the end of it: every picture gets a second try. */
export function loadImage(url: string) {
  let picture = pictures.get(url)
  if (!picture) {
    picture = fetchImage(url).catch(() => fetchImage(url))
    picture.catch(() => pictures.delete(url))
    pictures.set(url, picture)
  }
  return picture
}

/** The things lying around in a room. Whatever is part of the painting needs no picture of its own. */
export const looseObjects = ({ targets, decoys }: SearchScene) => [...targets, ...decoys].filter((t) => !t.painted)

const loadAll = (urls: (string | undefined)[]) => Promise.allSettled(urls.map((url) => url && loadImage(url)))
export const loadRoom = (search: SearchScene) => loadAll([search.painting.url, ...looseObjects(search).map((t) => objectUrl(t.id))])

/** Fetches the room for a chapter while the player is still reading. */
export async function warmRoom({ intro, search }: Level) {
  if (intro.backdrop !== 'room') await loadAll([paintedRoom('house-dark')])
  await Promise.allSettled([loadRoom(search), import('../game/createSearch')])
}

/** Fetches the questioning while the player is still searching. */
export async function warmTalk({ interrogation, search }: Level) {
  await loadRoom(search)
  if (interrogation) await loadAll([search.painting.talk, ...MOODS.map((mood) => paintedPerson(interrogation.suspect, mood))])
}
