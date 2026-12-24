import { describe, expect, it } from 'vitest'
import { findLevel } from '../levels'
import { BOARD, type CardId, cardSize, DEDUCTIONS, findDeduction, PEOPLE, START_AT } from './board'
import { EVIDENCE } from './evidence'

const all = Object.keys(START_AT) as CardId[]

describe('the board', () => {
  it('has a place for every person and every piece of evidence', () => {
    expect([...all].sort()).toEqual([...PEOPLE, ...Object.keys(EVIDENCE)].sort())
  })

  it('starts with every card on the board and none covering another', () => {
    const boxes = all.map((id) => ({ id, x: START_AT[id][0], y: START_AT[id][1], ...cardSize(id) }))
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
