import type { Figure, Suspect, Mood, Speaker } from '../levels/types'

/** The painted pictures, by file name. */
const names = (files: Record<string, string>) =>
  Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').at(-1)!.replace('.avif', ''), url])) as Record<string, string | undefined>

const PEOPLE = names(import.meta.glob<string>('../assets/people/*.avif', { eager: true, query: '?url', import: 'default' }))
const ROOMS = names(import.meta.glob<string>('../assets/rooms/*.avif', { eager: true, query: '?url', import: 'default' }))
const OBJECTS = names(import.meta.glob<string>('../assets/objects/*.avif', { eager: true, query: '?url', import: 'default' }))

export const paintedPerson = (who: Figure, mood: Mood) => PEOPLE[`${who.toLowerCase().replaceAll(' ', '-')}-${mood}`]
export const MOODS: Mood[] = ['calm', 'nervous', 'angry', 'shocked', 'broken']
/** Where each face is in its picture, across and down, so it can be put anywhere on the screen. */
const FACE: Record<Figure, [number, number]> = { Joshua: [0.47, 0.16], Abigail: [0.52, 0.16], Emmanuel: [0.47, 0.16], Elizabeth: [0.54, 0.2], Dapo: [0.57, 0.18], Gbenga: [0.54, 0.19], Yinka: [0.53, 0.145], Risikat: [0.47, 0.25], 'Mama Lace': [0.51, 0.28], Halima: [0.41, 0.185], Ladi: [0.53, 0.16], Zara: [0.445, 0.155], Kene: [0.525, 0.17], Tobe: [0.48, 0.145], 'Tobe Okafor': [0.47, 0.14], Bitrus: [0.5, 0.15], 'Bitrus in the jacket': [0.45, 0.16] }
/** You, and people who are only heard, have no picture. */
export const hasFace = (who: Speaker): who is Suspect => Object.hasOwn(FACE, who)
export const faceAt = (who: Figure) => ({ '--across': FACE[who][0], '--down': FACE[who][1] })
export const paintedRoom = (id: string) => ROOMS[id]
export function objectUrl(id: string): string {
  const url = OBJECTS[id]
  if (!url) throw new Error(`No picture for "${id}"`)
  return url
}
