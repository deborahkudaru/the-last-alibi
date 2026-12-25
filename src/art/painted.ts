import type { Character, Mood } from '../levels/types'
import { objectSvg, svgUrl } from './objects'

/** The painted pictures, by file name. Anything not painted yet falls back to its drawing. */
const names = (files: Record<string, string>) =>
  Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').at(-1)!.replace('.webp', ''), url])) as Record<string, string | undefined>

const PEOPLE = names(import.meta.glob<string>('../assets/people/*.webp', { eager: true, query: '?url', import: 'default' }))
const ROOMS = names(import.meta.glob<string>('../assets/rooms/*.webp', { eager: true, query: '?url', import: 'default' }))
const OBJECTS = names(import.meta.glob<string>('../assets/objects/*.webp', { eager: true, query: '?url', import: 'default' }))

/** Somebody who has a picture, but not in this mood, keeps their calm face. */
export const paintedPerson = (who: Character, mood: Mood) => PEOPLE[`${who.toLowerCase()}-${mood}`] ?? PEOPLE[`${who.toLowerCase()}-calm`]
export const MOODS: Mood[] = ['calm', 'nervous', 'angry', 'shocked', 'broken']
/** Somebody has to have every mood before they can be questioned as a painting. */
export const isPainted = (who: Character) => MOODS.every((mood) => `${who.toLowerCase()}-${mood}` in PEOPLE)
export const paintedRoom = (id: string) => ROOMS[id]
/** Behind people whose own room has not been painted yet. */
export const ANY_ROOM = ROOMS['study-talk']!
export const paintedObject = (id: string) => OBJECTS[id]
export const objectUrl = (id: string) => OBJECTS[id] ?? svgUrl(objectSvg(id))
