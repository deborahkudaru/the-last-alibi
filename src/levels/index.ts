import type { EvidenceId } from '../data/evidence'
import { BACKSTAGE } from './backstage'
import { BEDROOM } from './bedroom'
import { CLOTH_STORE } from './clothStore'
import { DRESSING_ROOM } from './dressingRoom'
import { FINALE } from './finale'
import { KITCHEN } from './kitchen'
import { LIVING_ROOM } from './livingRoom'
import { MESSAGE_REPLAY } from './messageReplay'
import { OWAMBE_REPLAY } from './owambeReplay'
import { PARTY_HALL } from './partyHall'
import { PARTY_KITCHEN } from './partyKitchen'
import { REPLAY } from './replay'
import { SMART_DINING } from './smartDining'
import { SMART_GARAGE } from './smartGarage'
import { SMART_KITCHEN } from './smartKitchen'
import { SMART_SERVER } from './smartServer'
import { SMART_STUDY } from './smartStudy'
import { SMART_TUNNEL } from './smartTunnel'
import { STORAGE_ROOM } from './storageRoom'
import { STUDY } from './study'
import type { Character, Level, Story } from './types'
import { VIP_LOUNGE } from './vipLounge'

/** To add a level, write it in its own file and list it here. To add a new mystery, add another story. */
export const STORIES: Story[] = [
  {
    id: 'last-alibi',
    title: 'The Last Alibi',
    tagline: 'A Night in Rayfield',
    cover: 'house',
    outside: { lit: 'house', dark: 'house-dark', dawn: 'house-dawn' },
    weather: 'wind',
    victim: 'victor',
    cast: [
      { who: 'Joshua', about: "Joshua Pam. Victor's nephew." },
      { who: 'Emmanuel', about: "Emmanuel. Victor's business partner." },
      { who: 'Elizabeth', about: "Elizabeth Pam. Victor's wife." },
      { who: 'Abigail', about: "Abigail Danjuma. Victor's personal assistant." },
    ],
    levels: [STUDY, KITCHEN, BEDROOM, LIVING_ROOM, STORAGE_ROOM, FINALE],
    replay: REPLAY,
  },
  {
    id: 'last-owambe',
    title: 'The Last Owambe',
    tagline: 'A Night in Surulere',
    cover: 'event-centre',
    outside: { lit: 'event-centre', dawn: 'event-centre-dawn' },
    weather: 'rain',
    victim: 'mama-lace',
    cast: [
      { who: 'Dapo', about: "Dapo Coker. Mama Lace's only son." },
      { who: 'Gbenga', about: 'Gbenga Coker. Her husband.' },
      { who: 'Yinka', about: 'Yinka. Her best friend, who flew in from London for the party.' },
      { who: 'Risikat', about: 'Risikat. Her younger sister, who sold the lace for the party.' },
    ],
    levels: [DRESSING_ROOM, PARTY_KITCHEN, VIP_LOUNGE, CLOTH_STORE, PARTY_HALL, BACKSTAGE],
    replay: OWAMBE_REPLAY,
  },
  {
    id: 'last-message',
    title: 'The Last Message',
    tagline: 'A Night in Jos',
    cover: 'smart-house',
    outside: { lit: 'smart-house', dawn: 'smart-house-dawn' },
    weather: 'wind',
    victim: 'tobe',
    cast: [
      { who: 'Halima', about: "Halima Sani. She came as Zara's friend from school." },
      { who: 'Ladi', about: "Ladi Dalyop. The cook. Her husband is Tobe's driver." },
      { who: 'Zara', about: "Zara Okafor. Tobe's wife." },
      { who: 'Kene', about: 'Kene Obi. He and Tobe built KoboJar together.' },
    ],
    levels: [SMART_DINING, SMART_KITCHEN, SMART_STUDY, SMART_SERVER, SMART_GARAGE, SMART_TUNNEL],
    replay: MESSAGE_REPLAY,
  },
]

export const LEVELS: Level[] = STORIES.flatMap((story) => story.levels)

export const findLevel = (id: unknown) => LEVELS.find((level) => level.id === id)

export const storyOf = (level: Level) => STORIES.find((story) => story.levels.includes(level))!

export const peopleIn = (story: Story): Character[] => story.cast.map(({ who }) => who)

export function neighbours(level: Level): { previous?: Level; next?: Level } {
  const { levels } = storyOf(level)
  const index = levels.indexOf(level)
  return { previous: levels[index - 1], next: levels[index + 1] }
}

export const evidenceIn = (level: Level): EvidenceId[] => [
  ...level.search.targets.flatMap((target) => target.evidence ?? []),
  level.closeUp.evidence,
  ...(level.meanwhile ?? []).flatMap((line) => line.evidence ?? []),
]

/** Everything the player already holds when a level starts. */
export function evidenceBefore(level: Level): EvidenceId[] {
  const { levels } = storyOf(level)
  return levels.slice(0, levels.indexOf(level)).flatMap(evidenceIn)
}

/** What a button that leads to this chapter says. */
export const nextLabel = ({ interrogation, secret }: Level) =>
  interrogation ? `Next suspect: ${interrogation.suspect}` : secret ? 'Go on' : 'Next: the accusation'
