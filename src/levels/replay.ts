import type { EvidenceId } from '../data/evidence'
import type { Figure, Mood } from './types'

export interface Moment {
  time: string
  /** The picture of the room, and what to call it if it matters where this was. */
  room: 'study' | 'kitchen' | 'bedroom' | 'living-room' | 'storage-room' | 'abigails-room'
    | 'dressing-room' | 'party-kitchen' | 'vip-lounge' | 'party-hall' | 'backstage'
    | 'smart-dining' | 'smart-kitchen' | 'smart-study' | 'server-room' | 'garage' | 'tunnel'
  place?: string
  who: Figure
  mood: Mood
  /** Stands beside them. */
  other?: Figure
  text: string
  /** What the player found that proves it. */
  clue: EvidenceId
  dark?: boolean
  shock?: boolean
}

/** What really happened, in order. Only for players who reached the best ending. Check every line against docs/case-bible.md. */
export const REPLAY: Moment[] = [
  { time: 'Fifteen years ago', room: 'storage-room', who: 'Emmanuel', mood: 'calm', clue: 'pit-warning', text: 'Victor and Emmanuel reopen Pit No. 7. Emmanuel is warned that it will fall, and he signs to keep digging. Eleven people die.' },
  { time: 'Soon after', room: 'living-room', who: 'Joshua', mood: 'broken', clue: 'crash-file', text: "Joshua's parents are going to report it. Emmanuel pays for the crash that kills them. Victor finds out, says nothing, and raises Joshua." },
  { time: 'Two years ago', room: 'abigails-room', who: 'Abigail', mood: 'calm', clue: 'family-photo', text: 'Abigail comes to work for Victor. Her father, Danjuma Gyang, was one of the eleven. She wants to know who is to blame.' },
  { time: 'Before tonight', room: 'living-room', who: 'Abigail', mood: 'calm', clue: 'three-letters', text: 'She prints three letters. One tells Joshua about his parents. One warns Emmanuel that Victor will name him. One invites you.' },
  { time: '8:20', place: 'The study', room: 'study', who: 'Joshua', mood: 'angry', clue: 'whisky-glass', text: 'Joshua has quarrelled with Victor. He leaves a drugged whisky on the desk. Victor never drinks it.' },
  { time: '8:35', place: 'The bedroom', room: 'bedroom', who: 'Elizabeth', mood: 'nervous', clue: 'suitcase', dark: true, text: "The light goes out. Elizabeth packs by candlelight. She has been taking Victor's money, and she is leaving him. But she kills nobody." },
  { time: '8:45', place: 'The study', room: 'study', who: 'Emmanuel', mood: 'angry', clue: 'buried-trophy', dark: true, shock: true, text: 'Victor is going to confess tonight, and say Emmanuel\'s name. Emmanuel hits him with the mining trophy.' },
  { time: '8:50', place: 'The kitchen', room: 'kitchen', who: 'Emmanuel', mood: 'nervous', clue: 'footprints', dark: true, text: 'He hears somebody coming and leaves by the veranda. He walks round the house through the dust, and into the kitchen.' },
  { time: '8:55', place: 'The study', room: 'study', who: 'Abigail', mood: 'calm', clue: 'speech-draft', dark: true, text: 'Abigail finds Victor dead. She looks under his cap. She takes the last page of his speech, and she tells nobody.' },
  { time: '9:10', place: 'The study', room: 'study', who: 'Abigail', mood: 'shocked', clue: 'victor', text: 'The light is back, and you are at the door. Abigail goes in again, and this time she "finds" him.' },
  { time: 'After 1:15', place: 'The storage room', room: 'storage-room', who: 'Abigail', mood: 'calm', clue: 'spare-key', shock: true, text: "You have locked Emmanuel in, and you think you have the only key. Abigail has another. She brings him Joshua's whisky, and he drinks it." },
  { time: 'Who killed who', room: 'storage-room', who: 'Abigail', mood: 'broken', other: 'Emmanuel', clue: 'casualty-list', text: 'Emmanuel killed Victor, to keep the pit a secret. Abigail killed Emmanuel, for her father.' },
]
