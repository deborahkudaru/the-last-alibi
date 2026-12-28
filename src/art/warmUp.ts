import { peopleIn, STORIES, storyOf } from '../levels'
import type { Moment } from '../levels/replay'
import type { Character, Level, Mood, SearchScene, Story } from '../levels/types'
import type { Stage } from '../stores/case'
import { MOODS, objectUrl, paintedPerson, paintedRoom } from './painted'

/** Pictures that are here or on the way, so nothing is fetched twice. */
const pictures = new Map<string, Promise<HTMLImageElement>>()
const arrived = new Set<string>()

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
    picture.then(() => arrived.add(url), () => pictures.delete(url))
    pictures.set(url, picture)
  }
  return picture
}

/** The things lying around in a room. Whatever is part of the painting needs no picture of its own. */
export const looseObjects = ({ targets, decoys }: SearchScene) => [...targets, ...decoys].filter((t) => !t.painted)

export const allHere = (urls: string[]) => urls.every((url) => arrived.has(url))
export const loadAll = (urls: string[], onEach?: () => void) => Promise.allSettled(urls.map((url) => loadImage(url).then(onEach)))
export const roomPictures = (search: SearchScene) => [search.painting.url, ...looseObjects(search).map((t) => objectUrl(t.id))]
const talkPictures = (search: SearchScene, who: Character[]) => [search.painting.talk, ...who.flatMap((name) => MOODS.map((mood) => paintedPerson(name, mood)!))]
const CLOSE_UPS = { dust: ['shelf'], footprints: ['floor'], torn: ['table'], compare: ['table'], rice: ['rice', 'rice-found'], letters: ['table'], powder: ['powder', 'table'], ice: ['ice', 'ice-found'], note: ['table', 'note'], receipts: ['table'], photo: ['photo'], houses: ['table'] }
const houses = ({ outside: { lit, dark, dawn } }: Story, sunrise = false) => [lit, dark, sunrise ? dawn : undefined].flatMap((id) => (id ? paintedRoom(id)! : []))

export const momentPictures = ({ room, who, mood, other, clue }: Moment) =>
  [paintedRoom(`${room}-talk`)!, paintedPerson(who, mood)!, ...(other ? [paintedPerson(other, 'calm')!] : []), objectUrl(clue)]

/** What a page cannot open without. A search has its own door to wait behind. */
export function pagePictures(stage: Stage, level: Level, pinned: string[]): string[] {
  const { search, intro, closeUp, interrogation } = level
  const story = storyOf(level)
  const people = (mood: Mood) => peopleIn(story).map((who) => paintedPerson(who, mood)!)
  switch (stage) {
    case 'title': return [paintedRoom(story.cover)!]
    // The one who comes up first. The others stand out of focus and may follow.
    case 'levels': return [search.painting.talk, ...(interrogation ? [paintedPerson(interrogation.suspect, 'calm')!] : people('calm'))]
    case 'intro': return intro.backdrop === 'room' ? [search.painting.url] : houses(story)
    case 'closeUp': return ['paper', ...CLOSE_UPS[closeUp.kind].map((id) => `closeup-${id}`), ...(closeUp.kind === 'houses' ? ['london-house'] : [])].map((id) => paintedRoom(id)!)
    case 'interrogation': return interrogation ? talkPictures(search, [interrogation.suspect]) : []
    case 'accusation': return [search.painting.talk, ...people('nervous')]
    case 'epilogue': return houses(story, true)
    case 'results': return interrogation ? talkPictures(search, [interrogation.suspect]) : houses(story, true)
    case 'replay': return story.replay ? momentPictures(story.replay[0]!) : []
    case 'board': return [...people('calm'), ...pinned.map(objectUrl)]
    default: return []
  }
}

/** Fetching ahead goes a few pictures at a time and stops when the player moves on, so it never holds up the page they want. */
let trip = 0
export const stopWarming = () => ++trip
async function warm(urls: string[], mine: number) {
  const queue = [...urls]
  const lane = async () => {
    while (mine === trip && queue.length) await loadImage(queue.shift()!).catch(() => {})
  }
  await Promise.all([lane(), lane(), lane()])
}

/** Fetches the room for a chapter while the player is still reading. The engine is one big file, so it only goes first when a room is sure to be next. */
export async function warmRoom(level: Level, next: boolean) {
  const { intro, search } = level
  const mine = stopWarming()
  if (next) void import('../game/createSearch').catch(() => {})
  await warm([...(intro.backdrop === 'room' ? [] : houses(storyOf(level))), ...roomPictures(search)], mine)
  if (mine === trip) await import('../game/createSearch').catch(() => {})
}

/** The rest of the night, in order, while the player reads. */
export const warmReplay = ({ replay = [] }: Story) => warm(replay.flatMap(momentPictures), stopWarming())

/** The front pages of the other stories, so that sliding to one never waits. */
export const warmCovers = () => warm(STORIES.map(({ cover }) => paintedRoom(cover)!), stopWarming())

/** Fetches the hands-on puzzle and then the questioning while the player is still searching. */
export async function warmTalk(level: Level) {
  const mine = stopWarming()
  const { interrogation, accusation, search } = level
  await loadAll(roomPictures(search))
  await warm([...pagePictures('closeUp', level, []), ...talkPictures(search, interrogation ? [interrogation.suspect] : (accusation?.choices ?? peopleIn(storyOf(level))))], mine)
}
