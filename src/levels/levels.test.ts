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
    const { killer, voice, choices, wrong, questions, confession, epilogue, finale } = level.accusation!
    expect([killer, ...Object.keys(wrong)].sort()).toEqual([...(choices ?? peopleIn(storyOf(level)))].sort())
    for (const { claim, proof, hit, miss } of questions) {
      expect([claim.who, miss.who]).toEqual([voice ?? killer, voice ?? killer])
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

describe('The Last Message', () => {
  it('keeps the words that the end of it depends on', () => {
    const lines = findLevel('smart-dining')!.interrogation!.rounds.at(-1)!.breakdown
    expect(lines.at(-1)).toEqual({ who: 'Kiki', text: 'He has travelled.' })
    expect(lines.at(-2)).toMatchObject({ who: 'Ladi', text: expect.stringContaining('has anybody seen my husband') })
    const { opening, rounds } = findLevel('smart-kitchen')!.interrogation!
    expect(rounds.at(-1)!.breakdown.slice(-2)).toMatchObject([
      { who: 'Ladi', text: 'I have told you mine. Now help me find Bitrus.' },
      { who: 'Kiki', text: 'Detective, Mrs Okafor is ready for you.' },
    ])
    expect(rounds[0]!.testimony.some((s) => s.text.includes('He waved at my window before he entered the car. Eight years, Oga has never waved at me.'))).toBe(true)
    expect(opening.find((l) => l.sound === 'clink')).toMatchObject({ who: 'Kiki', text: expect.stringContaining('(clink)') })
    const zara = findLevel('smart-study')!.interrogation!.rounds.at(-1)!.breakdown
    const slip = zara.findIndex((l) => l.who === 'Kiki' && l.text === 'Drink some water, Biscuit.')
    expect(zara[slip + 1]).toMatchObject({ who: 'Zara', text: expect.stringContaining('He must have taught it that.') })
    expect(findLevel('smart-server')!.intro.lines[1]).toMatchObject({ guest: 'Ladi', text: expect.stringContaining('You should not sit on that cold floor.') })
    expect(EVIDENCE['server-sign'].note).toContain('No internet = no Kiki. Kene, stop asking.')
    const { confession, credits } = findLevel('smart-garage')!.accusation!
    expect(confession!.some((l) => l.who === 'Kene' && l.text === 'You are very good at this, detective. That is what makes me afraid.')).toBe(true)
    expect(credits!.cut!.dark).toEqual({ who: 'Kiki', text: 'Well done, detective.' })
    expect(credits!.cut!.after.at(-1)).toMatchObject({ who: 'Ladi', text: 'There is no light. There is no network. So who is talking?' })
    expect(credits!.cut!.after.some((l) => l.text.includes('I was tired of it telling me that he has travelled. So I put off the light.'))).toBe(true)
  })

  it('stops its credits in the middle of the last name', () => {
    const { names, cut } = findLevel('smart-garage')!.accusation!.credits!
    const { reached } = cut!
    const [, last] = names.at(-1)!
    expect(last.startsWith(reached) && reached.length > 0 && reached.length < last.length).toBe(true)
    // At the real end they begin with that same name.
    expect(findLevel('smart-tunnel')!.accusation!.finale!.whole.credits!.names[0]![1]).toBe(last)
  })

  it('keeps the message and the last questions', () => {
    const { meanwhile, accusation } = findLevel('smart-tunnel')!
    expect(meanwhile!.find((l) => l.evidence === 'voice-message')).toMatchObject({ quiet: true, text: '"Ladi. Oga has given me his own jacket. He said this Jos cold will kill me. He wants me to warm the car. Cover my food, I am coming."' })
    expect(accusation!.questions.at(-1)!.proof).toContain('kene-drive')
    const { lines } = accusation!.finale!.whole
    expect(lines.at(-1)!.text).toBe('He did. He always says thank you.')
    expect(lines.some((l) => l.who === 'Zara' && l.text === 'You let me cry for you. And you called me Biscuit while I was doing it.')).toBe(true)
    expect(EVIDENCE['kene-drive'].note).toContain('stand in front of the customers and tell them where their money went.')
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
