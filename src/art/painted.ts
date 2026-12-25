import type { Character, Mood } from '../levels/types'

/** The painted pictures, by file name. */
const names = (files: Record<string, string>) =>
  Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').at(-1)!.replace('.webp', ''), url])) as Record<string, string | undefined>

const PEOPLE = names(import.meta.glob<string>('../assets/people/*.webp', { eager: true, query: '?url', import: 'default' }))
const ROOMS = names(import.meta.glob<string>('../assets/rooms/*.webp', { eager: true, query: '?url', import: 'default' }))
const OBJECTS = names(import.meta.glob<string>('../assets/objects/*.webp', { eager: true, query: '?url', import: 'default' }))

export const paintedPerson = (who: Character, mood: Mood) => PEOPLE[`${who.toLowerCase()}-${mood}`]
export const MOODS: Mood[] = ['calm', 'nervous', 'angry', 'shocked', 'broken']
export const paintedRoom = (id: string) => ROOMS[id]
export function objectUrl(id: string): string {
  const url = OBJECTS[id]
  if (!url) throw new Error(`No picture for "${id}"`)
  return url
}
