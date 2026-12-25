import { describe, expect, it } from 'vitest'
import { objectSvg } from '../art/objects'
import { paintedObject, paintedPerson } from '../art/painted'
import { PEOPLE } from '../data/board'
import { EVIDENCE } from '../data/evidence'
import { LIST_SLOTS } from '../game/searchRound'
import { evidenceBefore, evidenceIn, findLevel, LEVELS } from '.'

// These run on every level, so a new one cannot be added in a state the player could get stuck in.
describe.each(LEVELS)('level: $title', (level) => {
  const { targets, decoys, blackout } = level.search
  const held = [...evidenceBefore(level), ...evidenceIn(level)]

  it('asks for 12 things, all inside the scene and drawn', () => {
    expect(targets).toHaveLength(12)
    for (const { id, x, y, painted } of [...targets, ...decoys]) {
      expect(x > 0 && x < 1280 && y > 0 && y < 720, id).toBe(true)
      if (painted) continue
      if (level.search.painting) expect(paintedObject(id), id).toBeTruthy()
      else expect(objectSvg(id)).toContain('<svg')
    }
  })

  it('never hides one object behind another', () => {
    const all = [...targets, ...decoys]
    for (const a of all) {
      for (const b of all) {
        if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.id} and ${b.id}`).toBeGreaterThan((Math.min(a.size, b.size)) / 2)
      }
    }
  })

  it('has unique ids and a well-formed scene', () => {
    const ids = [...targets, ...decoys].map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
    if (level.search.painting) return expect([level.search.painting.url, level.search.painting.talk]).not.toContain(undefined)
    expect(level.search.art!(1280, 720)).toMatch(/^<svg[\s\S]*<\/svg>$/)
    expect(level.search.art!(1280, 720)).not.toMatch(/undefined|NaN/)
  })

  it('starts and ends its blackout during the search', () => {
    expect(blackout.from).toBeGreaterThan(0)
    expect(blackout.until).toBeGreaterThan(blackout.from)
    expect(blackout.until).toBeLessThan(targets.length)
    expect(targets.length).toBeGreaterThan(LIST_SLOTS)
  })

  it('ends in an interrogation or an accusation, never both', () => {
    expect(Boolean(level.interrogation)).not.toBe(Boolean(level.accusation))
  })

  it.runIf(level.interrogation)('can always be solved with evidence the player holds', () => {
    for (const { testimony, breakdown } of level.interrogation!.rounds) {
      const proof = testimony.flatMap((s) => s.brokenBy ?? [])
      expect(proof.length).toBeGreaterThan(0)
      for (const id of proof) expect(held).toContain(id)
      expect(breakdown.length).toBeGreaterThan(0)
    }
  })

  it.runIf(level.interrogation)('has the suspect speaking every statement and reply', () => {
    const { rounds, suspect, wrong } = level.interrogation!
    for (const line of [...rounds.flatMap((r) => r.testimony), ...rounds.flatMap((r) => r.testimony.map((s) => s.press)), ...Object.values(wrong)]) {
      expect(line.who).toBe(suspect)
    }
  })

  it.runIf(level.interrogation && level.search.painting)('has a picture of the suspect in every mood', () => {
    const { suspect } = level.interrogation!
    const moods = ['calm', 'nervous', 'angry', 'shocked', 'broken'] as const
    expect(new Set(moods.map((mood) => paintedPerson(suspect, mood))).size).toBe(moods.length)
  })

  it.runIf(level.accusation)('has an answer for everybody, and can be proven', () => {
    const { killer, choices, wrong, questions, confession, epilogue, finale } = level.accusation!
    expect([killer, ...Object.keys(wrong)].sort()).toEqual([...(choices ?? PEOPLE)].sort())
    for (const { claim, proof, hit, miss } of questions) {
      expect([claim.who, miss.who]).toEqual([killer, killer])
      expect(proof.length).toBeGreaterThan(0)
      for (const id of proof) expect(held).toContain(id)
      expect(hit.length).toBeGreaterThan(0)
    }
    // Something always follows, whichever way it ends.
    const ways = finale ? Object.values(finale).map((e) => [e.lines, e.epilogue]) : [[confession, epilogue]]
    for (const part of ways.flat()) expect(part?.length).toBeGreaterThan(0)
  })
})

describe('the case', () => {
  it('asks for the motive last, because the best ending depends on it', () => {
    const { questions } = findLevel('finale')!.accusation!
    expect(questions.at(-1)!.proof).toContain('family-photo')
  })

  it('uses every piece of evidence once', () => {
    expect(LEVELS.flatMap(evidenceIn).sort()).toEqual(Object.keys(EVIDENCE).sort())
  })

  it("keeps the lines about Abigail, which the final act depends on", () => {
    const lastLine = (id: string) => findLevel(id)!.interrogation!.rounds.at(-1)!.breakdown.at(-1)
    expect(lastLine('study')).toMatchObject({ who: 'Abigail', text: expect.stringContaining('Whoever hit Oga') })
    // She interrupts Emmanuel just as he asks who warned him.
    const [asks, interrupts] = findLevel('storage-room')!.accusation!.confession!.slice(-2)
    expect(asks).toMatchObject({ who: 'Emmanuel', text: expect.stringContaining('Who sent me that note') })
    expect(interrupts).toMatchObject({ who: 'Abigail' })
    expect(lastLine('living-room')).toMatchObject({ who: 'Abigail', text: expect.stringContaining('It is the only one') })
    expect(lastLine('bedroom')).toMatchObject({ who: 'Elizabeth', text: expect.stringContaining("opens Victor's letters") })
    expect(lastLine('kitchen')).toMatchObject({ who: 'Emmanuel', text: expect.stringContaining('Abigail told us') })
  })
})
