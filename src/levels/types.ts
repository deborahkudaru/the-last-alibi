import type { EvidenceId } from '../data/evidence'
import type { Moment } from './replay'

export interface Target {
  id: string
  /** What the search list says. Some are riddles on purpose. */
  label: string
  x: number
  y: number
  /** Drawn size in scene units. */
  size: number
  angle?: number
  /** Already painted into the background, so there is no separate picture to draw. */
  painted?: boolean
  /** Other places in the painting that count as the same thing. */
  also?: { x: number; y: number }[]
  evidence?: EvidenceId
}

/**
 * A twist partway through a search. Most kinds limit what the player can see.
 * With 'tidy', the lamp goes out now and then, and some objects are elsewhere when it returns. With 'match', the light burns down and is struck again.
 * With 'footsteps', somebody walks past now and then, and the player must touch nothing.
 * With 'dust' and 'smoke', the lamp is on, but the air is full.
 * With 'balloons', they fall all over the room, and a tap pops the one in front.
 * With 'party', the lamp is off and coloured party lights turn slowly through the room.
 */
export interface Blackout {
  kind: 'dark' | 'dust' | 'smoke' | 'flicker' | 'tidy' | 'match' | 'footsteps' | 'party' | 'balloons'
  /** Number of objects found when it starts and ends. */
  from: number
  until: number
  startText: string
  endText: string
}

export interface SearchScene {
  /** The painted room, what is behind the suspect in it, and where its moonlight comes from. Its objects are painted too. */
  painting: {
    url: string
    talk: string
    moon?: { x: number; y: number }
    /** The colour of the lamp, if it is not a warm bulb. */
    lamp?: number
  }
  targets: Target[]
  /** Never on the list. They keep the room cluttered. */
  decoys: Target[]
  blackout: Blackout
  /** Where the room's lamp is. */
  light: { x: number; y: number }
}

export type Mood = 'calm' | 'nervous' | 'angry' | 'shocked' | 'broken'
export type Character = 'Joshua' | 'Emmanuel' | 'Elizabeth' | 'Abigail' | 'Dapo' | 'Gbenga' | 'Yinka' | 'Risikat'
/** Somebody who can stand in a picture. The victim is only seen in the replay. */
export type Figure = Character | 'Mama Lace'
/** Simi is only ever heard, so there is no picture of her. Until somebody finds her, she is a small voice. */
export type Speaker = Character | 'You' | 'Simi' | 'A small voice'

export interface Line {
  who: Speaker
  text: string
  mood?: Mood
  /** Only said if the suspect trusts the player by now, or has had enough of them. */
  when?: 'trusting' | 'hurt'
}

/** Something the player can say, in their own words, and the answer to it. */
export interface Approach {
  say: string
  reply: Line
}

export interface Bluff extends Approach {
  works?: boolean
  /** What the player is told when it works, if there is more to it than listening again. */
  effect?: string
}

export interface Statement extends Line {
  /** What they add when the player presses them on it. */
  press: Line
  /** The player chooses how to treat the suspect. */
  approach: { comfort: Approach; press: string; bluff: Bluff }
  /** Evidence that proves this statement false. Any one of them is enough. */
  brokenBy?: EvidenceId[]
}

export interface Round {
  testimony: Statement[]
  /** What is said once the lie is exposed. Another round may follow. */
  breakdown: Line[]
}

export interface Interrogation {
  suspect: Character
  briefing: string
  opening: Line[]
  rounds: Round[]
  /** Replies to evidence that proves nothing. */
  wrong: Partial<Record<EvidenceId, Line>>
  wrongDefault: Line
  shutDown: string
}

export interface IntroLine {
  text: string
  /** Turns the house lights on or off from here. */
  lights?: boolean
  shock?: boolean
  scream?: boolean
  /** Morning comes. */
  dawn?: boolean
}

/** Something the killer says that the player has to prove wrong. */
export interface Question {
  claim: Line
  /** Any one of these is enough. */
  proof: EvidenceId[]
  hit: Line[]
  miss: Line
  /** Shown after a wrong answer, so nobody gets stuck. */
  hint: string
  /** Said instead from the second wrong answer on. */
  plainer?: string
}

export type EndingId = 'whole' | 'half' | 'free'

export interface FinaleEnding {
  title: string
  lines: Line[]
  epilogue: IntroLine[]
  lead: string
  question: string
}

export interface Accusation {
  killer: Character
  /** Replaces the usual question above the line-up. */
  prompt?: { title: string; text: string }
  /** Who can be accused. Everybody, unless this is set. */
  choices?: Character[]
  /** What is written under somebody who has been ruled out, if it is not "Did not do it". */
  cleared?: Partial<Record<Character, string>>
  /** Why it was not each of the others. */
  wrong: Partial<Record<Character, Line[]>>
  opening: Line[]
  questions: Question[]
  /** What follows when everything is proven. */
  confession?: Line[]
  epilogue?: IntroLine[]
  /** Used instead in the last chapter, where a wrong choice is final and proof can be missed. */
  finale?: Record<EndingId, FinaleEnding>
}

/** A push for somebody who is stuck. It costs nothing. */
export interface Help {
  who: Speaker
  /** What each thing on the search list looks like. */
  search: Record<string, string>
  /** For each round of questions: which statement to doubt, and then what to show. */
  rounds?: [string, string][]
}

/** One chapter of a story. Players see each one as a suspect. */
export interface Level {
  id: string
  /** The room. */
  title: string
  /** Not mentioned anywhere until it is unlocked, because it gives away what happened before it. */
  secret?: boolean
  /** The teaser is shown before they are questioned, so it must not give a lie away. */
  profile: { name: string; role: string; teaser: string; tab?: string }
  intro: { backdrop: 'house' | 'room'; lines: IntroLine[] }
  search: SearchScene
  /** Comes before the questioning, unless it is the last thing that happens. */
  closeUp: { kind: 'dust' | 'footprints' | 'torn' | 'compare' | 'rice' | 'letters' | 'powder' | 'ice' | 'note' | 'receipts' | 'photo' | 'houses'; evidence: EvidenceId; last?: boolean }
  help?: Help
  /** Every chapter ends in one of these two. */
  interrogation?: Interrogation
  accusation?: Accusation
  ending: { headline: string; lead: string; question: string }
}

export interface Story {
  id: string
  title: string
  tagline: string
  /** The room, or the house, on the front page. */
  cover: string
  /** The building from outside, at night, without power and at sunrise. */
  outside: { lit: string; dark?: string; dawn: string }
  /** What is blowing or falling outside, all night. */
  weather: 'wind' | 'rain'
  /** Pinned to the board from the start. */
  victim: EvidenceId
  /** Everybody who could have done it, and what the board says about them. */
  cast: { who: Character; about: string }[]
  /** Played in order. Finishing one unlocks the next. */
  levels: Level[]
  /** What really happened, for players who reached the best ending. */
  replay?: Moment[]
  /** More chapters are still being made. */
  unfinished?: boolean
}
