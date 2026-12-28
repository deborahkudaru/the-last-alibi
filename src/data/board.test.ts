import { describe, expect, it } from 'vitest'
import { evidenceIn, findLevel, peopleIn, STORIES } from '../levels'
import { BOARD, type CardId, cardSize, DEDUCTIONS, findDeduction, START_AT } from './board'
import type { Story } from '../levels/types'
import { EVIDENCE } from './evidence'

const all = Object.keys(START_AT) as CardId[]
const cardsOf = (story: Story): CardId[] => [...peopleIn(story), ...story.levels.flatMap(evidenceIn)]

describe('the board', () => {
  it('only connects things from the same story', () => {
    const boards = STORIES.map((story) => cardsOf(story))
    for (const { between, note } of DEDUCTIONS) expect(boards.some((cards) => between.every((id) => cards.includes(id))), note).toBe(true)
  })

  it('has a place for every person and every piece of evidence', () => {
    expect([...all].sort()).toEqual([...STORIES.flatMap(peopleIn), ...Object.keys(EVIDENCE)].sort())
  })

  it.each(STORIES)('starts with every card of $title on the board and none covering another', (story) => {
    const boxes = cardsOf(story).map((id) => ({ id, x: START_AT[id][0], y: START_AT[id][1], ...cardSize(id) }))
    for (const a of boxes) {
      expect(a.x >= 0 && a.y >= 0 && a.x + a.w <= BOARD.width && a.y + a.h <= BOARD.height, a.id).toBe(true)
      for (const b of boxes) {
        const overlap = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
        if (a !== b) expect(overlap, `${a.id} and ${b.id}`).toBe(false)
      }
    }
  })

  it('has one deduction per pair, found in either order', () => {
    const pairs = DEDUCTIONS.map((d) => [...d.between].sort().join())
    expect(new Set(pairs).size).toBe(pairs.length)
    for (const d of DEDUCTIONS) expect(findDeduction(d.between[1], d.between[0])).toBe(d)
  })

  it('only waits for chapters that exist', () => {
    for (const { after } of DEDUCTIONS) {
      if (after) expect(findLevel(after), after).toBeDefined()
    }
  })
})
