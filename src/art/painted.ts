import type { Character, Mood } from '../levels/types'

/** The painted pictures, by file name. */
const names = (files: Record<string, string>) =>
  Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').at(-1)!.replace('.avif', ''), url])) as Record<string, string | undefined>

const PEOPLE = names(import.meta.glob<string>('../assets/people/*.avif', { eager: true, query: '?url', import: 'default' }))
const ROOMS = names(import.meta.glob<string>('../assets/rooms/*.avif', { eager: true, query: '?url', import: 'default' }))
const OBJECTS = names(import.meta.glob<string>('../assets/objects/*.avif', { eager: true, query: '?url', import: 'default' }))

export const paintedPerson = (who: Character, mood: Mood) => PEOPLE[`${who.toLowerCase()}-${mood}`]
export const MOODS: Mood[] = ['calm', 'nervous', 'angry', 'shocked', 'broken']
/** Where each face is in its picture, across and down, so it can be put anywhere on the screen. */
const FACE: Record<Character, [number, number]> = { Joshua: [0.47, 0.16], Abigail: [0.52, 0.16], Emmanuel: [0.47, 0.16], Elizabeth: [0.54, 0.2] }
export const faceAt = (who: Character) => ({ '--across': FACE[who][0], '--down': FACE[who][1] })
export const paintedRoom = (id: string) => ROOMS[id]
export function objectUrl(id: string): string {
  const url = OBJECTS[id]
  if (!url) throw new Error(`No picture for "${id}"`)
  return url
}
