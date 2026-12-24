import type { EvidenceId } from '../data/evidence'
import { BEDROOM } from './bedroom'
import { FINALE } from './finale'
import { KITCHEN } from './kitchen'
import { LIVING_ROOM } from './livingRoom'
import { STORAGE_ROOM } from './storageRoom'
import { STUDY } from './study'
import type { Level, Story } from './types'

/** To add a level, write it in its own file and list it here. To add a new mystery, add another story. */
export const STORIES: Story[] = [
  {
    id: 'last-alibi',
    title: 'The Last Alibi',
    tagline: 'A Night in Rayfield',
    levels: [STUDY, KITCHEN, BEDROOM, LIVING_ROOM, STORAGE_ROOM, FINALE],
  },
]

export const LEVELS: Level[] = STORIES.flatMap((story) => story.levels)

export const findLevel = (id: unknown) => LEVELS.find((level) => level.id === id)

const storyOf = (level: Level) => STORIES.find((story) => story.levels.includes(level))!

export function neighbours(level: Level): { previous?: Level; next?: Level } {
  const { levels } = storyOf(level)
  const index = levels.indexOf(level)
  return { previous: levels[index - 1], next: levels[index + 1] }
}

export const evidenceIn = (level: Level): EvidenceId[] => [
  ...level.search.targets.flatMap((target) => target.evidence ?? []),
  level.closeUp.evidence,
]

/** Everything the player already holds when a level starts. */
export function evidenceBefore(level: Level): EvidenceId[] {
  const { levels } = storyOf(level)
  return levels.slice(0, levels.indexOf(level)).flatMap(evidenceIn)
}

/** What a button that leads to this chapter says. */
export const nextLabel = ({ interrogation, secret }: Level) =>
  interrogation ? `Next suspect: ${interrogation.suspect}` : secret ? 'Go on' : 'Next: the accusation'
