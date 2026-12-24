import type { Character } from '../levels/types'
import type { EvidenceId } from './evidence'

/** Things pinned to the player's board: people by name, evidence by id. */
export type CardId = Character | EvidenceId

export const BOARD = { width: 1600, height: 900 }
export const PEOPLE: Character[] = ['Joshua', 'Emmanuel', 'Elizabeth', 'Abigail']

export const cardSize = (id: CardId) =>
  (PEOPLE as CardId[]).includes(id) ? { w: 160, h: 196 } : id === 'victor' ? { w: 170, h: 196 } : { w: 124, h: 144 }

/** Where each card is pinned until the player moves it. */
export const START_AT: Record<CardId, [number, number]> = {
  Joshua: [40, 40], Emmanuel: [1400, 40], Elizabeth: [40, 664], Abigail: [1400, 664],
  victor: [715, 340],
  'pill-bottle': [250, 40], 'whisky-glass': [440, 130], 'speech-draft': [620, 40],
  'trophy-mark': [960, 230], 'key-register': [1110, 716],
  'kitchen-clock': [1050, 36], kettle: [1230, 36], 'gas-cylinder': [1190, 226], footprints: [1420, 300],
  suitcase: [250, 716], lease: [50, 470], 'bank-slips': [230, 500], 'torn-page': [420, 610],
  'spare-key': [1010, 570], 'tea-tray': [870, 550], 'family-photo': [700, 550], 'three-letters': [430, 330],
  'pit-warning': [1200, 420], 'buried-trophy': [1010, 420], 'crash-file': [560, 380], 'casualty-list': [1240, 580],
  'anonymous-letter': [230, 250], 'printer-match': [640, 716], 'old-photo': [830, 40], diary: [880, 716],
}

export interface Deduction {
  between: [CardId, CardId]
  note: string
  /** The chapter that must be finished before this can be proven. Until then it is only a theory. */
  after?: string
}

export const DEDUCTIONS: Deduction[] = [
  { between: ['Joshua', 'pill-bottle'], note: 'His name is on the label. He was in the study tonight.' },
  { between: ['pill-bottle', 'whisky-glass'], note: 'That bitter smell. The tablets went into the drink.' },
  { between: ['whisky-glass', 'victor'], note: 'The glass is still full. Whatever killed Victor, it was not the whisky.' },
  { between: ['kitchen-clock', 'kettle'], note: 'No light from 8:35 to 9:05, so nobody boiled a kettle.' },
  { between: ['Emmanuel', 'gas-cylinder'], note: 'He says he lit the cooker. There was no gas.' },
  { between: ['Emmanuel', 'footprints'], note: 'Somebody in smooth shoes came in from outside. He admits he was out there, and now he is in slippers.' },
  { between: ['Elizabeth', 'suitcase'], note: 'She was packing by candlelight at quarter to nine. That is her alibi.' },
  { between: ['Elizabeth', 'lease'], note: 'She was leaving him. She had been planning it since September.' },
  { between: ['bank-slips', 'torn-page'], note: 'First she practised his signature. Then she used it.' },
  { between: ['anonymous-letter', 'Joshua'], note: 'This is what brought him here so angry.' },
  { between: ['anonymous-letter', 'printer-match'], note: 'The letter was printed inside this house.' },
  { between: ['Abigail', 'printer-match'], note: 'She printed it. She says Victor asked her to.', after: 'living-room' },
  { between: ['old-photo', 'trophy-mark'], note: 'Pit No. 7 again. The missing trophy is from the day they opened it.' },
  { between: ['old-photo', 'Emmanuel'], note: 'He was there from the start, standing next to Daniel.' },
  { between: ['Abigail', 'key-register'], note: 'That neat handwriting is hers. She controls every spare key.', after: 'living-room' },
  { between: ['trophy-mark', 'buried-trophy'], note: 'From the shelf to the rice. This is what killed Victor.' },
  { between: ['footprints', 'buried-trophy'], note: 'The hidden shoes fit the prints on the kitchen floor.' },
  { between: ['Emmanuel', 'pit-warning'], note: 'He was warned, and he signed to keep digging.' },
  { between: ['pit-warning', 'casualty-list'], note: 'One signature, and eleven people died.' },
  { between: ['pit-warning', 'speech-draft'], note: 'This is what Victor was going to put right tonight.' },
  { between: ['Emmanuel', 'crash-file'], note: 'He paid the mechanic the day before Daniel and Ruth died.' },
  { between: ['Joshua', 'crash-file'], note: 'His parents. The letter told him the truth.' },
  { between: ['Emmanuel', 'buried-trophy'], note: 'His shoes, and his weapon.', after: 'storage-room' },
  { between: ['key-register', 'spare-key'], note: 'Her own register says it. Storage room, two keys.' },
  { between: ['Abigail', 'spare-key'], note: 'She told you there was only one.' },
  { between: ['tea-tray', 'whisky-glass'], note: 'The fifth ring fits the glass. It left the study on her tray.' },
  { between: ['three-letters', 'printer-match'], note: 'Joshua, Emmanuel and you. One printer called all of you here.' },
  { between: ['family-photo', 'casualty-list'], note: 'The same man, and the same little girl.' },
  // These give away the ending, so they stay theories until then. See docs/case-bible.md.
  { between: ['speech-draft', 'diary'], note: 'Victor listed four guests. Her diary has a fifth: you. He never invited you.', after: 'finale' },
  { between: ['Abigail', 'trophy-mark'], note: '"Whoever hit Oga." Nobody had said he was hit.', after: 'finale' },
  { between: ['Abigail', 'family-photo'], note: 'She came here for him.', after: 'finale' },
  { between: ['Abigail', 'casualty-list'], note: 'Danjuma Gyang had a daughter. She never really hid her name.', after: 'finale' },
]

export function findDeduction(a: CardId, b: CardId): Deduction | undefined {
  return DEDUCTIONS.find(({ between: [x, y] }) => (x === a && y === b) || (x === b && y === a))
}
