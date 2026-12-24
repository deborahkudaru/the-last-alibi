import { describe, expect, it } from 'vitest'
import { STUDY } from '../levels/study'
import { COMBO_WINDOW, LIST_SLOTS, MAX_COMBO, SearchRound, stars, timeBonus, NOISE_PENALTY } from './searchRound'

const TARGETS = STUDY.search.targets
const start = () => new SearchRound(TARGETS)

describe('search round', () => {
  it('can be finished, finding every object exactly once', () => {
    const round = start()
    const found: string[] = []
    while (!round.done) {
      const target = round.listed.find((t) => t !== null)!
      const result = round.tap(target.x, target.y, found.length)
      if (result.type !== 'found') throw new Error(`could not find ${target.id}`)
      found.push(result.target.id)
    }
    expect(found.sort()).toEqual(TARGETS.map((t) => t.id).sort())
    expect(round.listed.every((t) => t === null)).toBe(true)
  })

  it('builds a combo up to the limit, then drops it when the player is slow', () => {
    const round = start()
    for (let i = 0; i < MAX_COMBO + 1; i++) {
      const target = round.listed[0]!
      round.tap(target.x, target.y, i)
    }
    expect(round.combo).toBe(MAX_COMBO)
    const target = round.listed[0]!
    round.tap(target.x, target.y, 100 + COMBO_WINDOW)
    expect(round.combo).toBe(1)
  })

  it('punishes a miss but never goes below zero', () => {
    const round = start()
    expect(round.tap(0, 719, 0).type).toBe('miss')
    expect(round.score).toBe(0)
    round.tap(TARGETS[0]!.x, TARGETS[0]!.y, 1)
    round.tap(0, 719, 2)
    expect(round).toMatchObject({ score: 50, combo: 0 })
  })

  it('finds an object where it was moved to, without changing the level', () => {
    const round = start()
    const { id, x, y } = TARGETS[1]!
    round.move(id, 1200, 700)
    expect(round.hit(x, y)?.id).not.toBe(id)
    expect(round.hit(1200, 700)?.id).toBe(id)
    expect(TARGETS[1]).toMatchObject({ x, y })
  })

  it('punishes noise without picking anything up', () => {
    const round = start()
    const { x, y } = TARGETS[0]!
    round.tap(x, y, 0)
    round.tap(TARGETS[1]!.x, TARGETS[1]!.y, 1)
    round.makeNoise()
    expect(round).toMatchObject({ found: 2, combo: 0, score: 300 - NOISE_PENALTY })
  })

  it('does not count objects that are not on the list yet', () => {
    const later = TARGETS[LIST_SLOTS + 1]!
    expect(start().hit(later.x, later.y)?.id).not.toBe(later.id)
  })
})

describe('scoring', () => {
  it('runs the time bonus down to zero', () => {
    expect(timeBonus(0)).toBe(1200)
    expect(timeBonus(500)).toBe(0)
  })

  it('always gives at least one star', () => {
    expect([0, 3000, 5000].map(stars)).toEqual([1, 2, 3])
  })
})
