import { describe, expect, it } from 'vitest'
import { objectUrl, paintedPerson } from '../art/painted'
import { EVIDENCE } from '../data/evidence'
import { LIST_SLOTS } from '../game/searchRound'
import { evidenceBefore, evidenceIn, findLevel, LEVELS, peopleIn, STORIES, storyOf } from '.'

// These run on every level, so a new one cannot be added in a state the player could get stuck in.
describe.each(LEVELS)('level: $title', (level) => {
  const { targets, decoys, blackout } = level.search
  const held = [...evidenceBefore(level), ...evidenceIn(level)]

  it('asks for 12 things, all inside the scene and drawn', () => {
    expect(targets).toHaveLength(12)
    for (const { id, x, y, painted } of [...targets, ...decoys]) {
      expect(x > 0 && x < 1280 && y > 0 && y < 720, id).toBe(true)
      if (painted) continue
      expect(objectUrl(id), id).toBeTruthy()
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
    expect([level.search.painting.url, level.search.painting.talk]).not.toContain(undefined)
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

  it.runIf(level.help)('helps with everything a player can get stuck on, and never names anybody', () => {
    const { search, rounds = [] } = level.help!
    expect(Object.keys(search).sort()).toEqual(targets.map((t) => t.id).sort())
    expect(rounds).toHaveLength(level.interrogation?.rounds.length ?? 0)
    for (const text of [...Object.values(search), ...rounds.flat()]) for (const who of peopleIn(storyOf(level))) expect(text).not.toContain(who)
  })

  it.runIf(level.interrogation)('has the suspect speaking every statement and reply', () => {
    const { rounds, suspect, wrong } = level.interrogation!
    for (const line of [...rounds.flatMap((r) => r.testimony), ...rounds.flatMap((r) => r.testimony.map((s) => s.press)), ...Object.values(wrong)]) {
      expect(line.who).toBe(suspect)
    }
  })

  it.runIf(level.interrogation)('has a picture of the suspect in every mood', () => {
    const { suspect } = level.interrogation!
    const moods = ['calm', 'nervous', 'angry', 'shocked', 'broken'] as const
    expect(new Set(moods.map((mood) => paintedPerson(suspect, mood))).size).toBe(moods.length)
  })

  it.runIf(level.accusation)('has an answer for everybody, and can be proven', () => {
    const { killer, choices, wrong, questions, confession, epilogue, finale } = level.accusation!
    expect([killer, ...Object.keys(wrong)].sort()).toEqual([...(choices ?? peopleIn(storyOf(level)))].sort())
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

describe('the stories', () => {
  it('never share a chapter, a person or evidence, because saves and the board go by name', () => {
    const names = STORIES.flatMap((story) => [...peopleIn(story), ...story.levels.map((l) => l.id), ...story.levels.flatMap(evidenceIn)])
    expect(new Set(names).size).toBe(names.length)
  })

  it('keep the lines that the end of the owambe depends on', () => {
    const lines = findLevel('dressing-room')!.interrogation!.rounds.at(-1)!.breakdown
    expect(lines.at(-1)).toEqual({ who: 'Simi', text: 'Somebody in green lace. With ugly shoes.' })
    expect(lines.some((l) => l.who === 'Yinka' && l.text.includes('That lace! It scratches you under the arms like a cat.'))).toBe(true)
    expect(findLevel('vip-lounge')!.interrogation!.rounds[0]!.testimony[0]!.text).toBe('Darling, you can cross me off. Look at me.')
    expect(findLevel('vip-lounge')!.interrogation!.opening.at(-1)!.text).toContain('looking left and right')
  })
})

describe('the case', () => {
  it('asks for the motive last, because the best ending depends on it', () => {
    const { questions } = findLevel('finale')!.accusation!
    expect(questions.at(-1)!.proof).toContain('family-photo')
    expect(findLevel('backstage')!.accusation!.questions.at(-1)!.proof).toContain('house-advert')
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
