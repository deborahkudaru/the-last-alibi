import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { evidenceIn, STORIES } from '../levels'
import { DRESSING_ROOM } from '../levels/dressingRoom'
import { KITCHEN } from '../levels/kitchen'
import { STUDY } from '../levels/study'
import { SAVE_KEY, useCaseStore } from './case'

let saved: Map<string, string>

function freshStore() {
  setActivePinia(createPinia())
  return useCaseStore()
}

function finishStudy(score: number) {
  const store = freshStore()
  store.play(STUDY)
  store.scores.search = score
  store.go('results')
  return store
}

beforeEach(() => {
  saved = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
  })
})

describe('case store', () => {
  it('starts at the title with nothing to continue', () => {
    expect(freshStore()).toMatchObject({ stage: 'title', canContinue: false })
  })

  it('adds evidence once', () => {
    const store = freshStore()
    store.addEvidence('whisky-glass')
    store.addEvidence('whisky-glass')
    expect(store.notebook.map((item) => item.name)).toEqual(['Glass of whisky'])
  })

  it('continues from the saved stage after a reload', () => {
    const before = freshStore()
    before.play(STUDY)
    before.addEvidence('pill-bottle')
    before.scores.search = 4200
    before.go('interrogation')

    const after = freshStore()
    expect(after).toMatchObject({ stage: 'title', canContinue: true })
    after.resume()
    expect(after).toMatchObject({ stage: 'interrogation', found: ['pill-bottle'], total: 4200 })
    expect(after.level.id).toBe('study')
  })

  it('keeps the kitchen locked until the study is finished', () => {
    const store = freshStore()
    expect(store.isUnlocked(KITCHEN)).toBe(false)
    store.play(KITCHEN)
    expect(store.stage).toBe('title')

    const after = finishStudy(3000)
    after.play(KITCHEN)
    expect(after).toMatchObject({ stage: 'intro', found: evidenceIn(STUDY), total: 0 })
  })

  it('keeps the best score when a replay goes worse', () => {
    const store = finishStudy(5000)
    store.play(STUDY)
    expect(store.found).toEqual([])
    store.scores.search = 100
    store.go('results')
    expect(freshStore().best).toEqual({ study: 5000 })
  })

  it('unlocks what comes next once the credits start, and never lets anybody miss their end', () => {
    const garage = STORIES.flatMap((s) => s.levels).find((l) => l.id === 'smart-garage')!
    const story = STORIES.find((s) => s.levels.includes(garage))!
    const store = freshStore()
    store.openStory(story)
    for (const l of story.levels.slice(0, story.levels.indexOf(garage))) store.best[l.id] = 3000
    store.play(garage)
    store.scores.interrogation = 1500
    store.go('credits')
    expect(store.best[garage.id]).toBe(1500)

    // The page is closed in the middle of them, and opened again.
    const after = freshStore()
    expect(after).toMatchObject({ stage: 'title', canContinue: true })
    after.go('levels')
    expect(after.stage).toBe('credits')
    after.go('levels')
    expect(after.stage).toBe('levels')
  })

  it('carries over a study finished before there were levels', () => {
    saved.set(SAVE_KEY, JSON.stringify({ version: 2, stage: 'results', found: [], scores: { search: 3000, interrogation: 1500 } }))
    const store = freshStore()
    expect(store.isUnlocked(KITCHEN)).toBe(true)
    expect(store.best).toEqual({ study: 4500 })
    // Continue goes straight to the next suspect.
    store.resume()
    expect(store.stage).toBe('intro')
    expect(store.level.id).toBe('kitchen')
  })

  it('keeps the board between visits', () => {
    const store = finishStudy(3000)
    store.moveCard('victor', 100, 200)
    store.addString('Joshua', 'pill-bottle')
    store.addString('pill-bottle', 'Joshua')
    store.addString('Joshua', 'victor')
    const after = freshStore()
    expect(after.cardAt('victor')).toEqual([100, 200])
    expect(after.strings).toEqual([['Joshua', 'pill-bottle'], ['Joshua', 'victor']])
    expect(after.provenCount).toBe(1)
    after.cutString('victor', 'Joshua')
    expect(freshStore().strings).toHaveLength(1)
  })

  it('leaves a theory unproven until its chapter is finished', () => {
    const store = finishStudy(3000)
    store.addString('Abigail', 'key-register')
    expect(store.isProven('Abigail', 'key-register')).toBe(false)
    store.best['living-room'] = 3000
    expect(store.isProven('Abigail', 'key-register')).toBe(true)
  })

  it('keeps every story in its own save', () => {
    const store = finishStudy(3000)
    store.openStory(STORIES[1]!)
    expect(store).toMatchObject({ stage: 'title', canContinue: false, best: {}, found: [] })
    store.play(DRESSING_ROOM)
    store.addEvidence('betting-slips')
    store.leave()

    // The next visit opens on the story that was played last, in the same place.
    const after = freshStore()
    expect(after).toMatchObject({ stage: 'title', canContinue: true })
    after.resume()
    expect(after).toMatchObject({ stage: 'intro', found: ['betting-slips'] })
    expect(after.boardCards).toEqual(['Dapo', 'Gbenga', 'Yinka', 'Risikat', 'mama-lace', 'betting-slips'])

    after.reset()
    after.openStory(STORIES[0]!)
    expect(after.best).toEqual({ study: 3000 })
    expect(after.isUnlocked(KITCHEN)).toBe(true)
  })

  it('ignores a damaged board but keeps the rest of the save', () => {
    finishStudy(3000)
    const save = JSON.parse(saved.get(SAVE_KEY)!)
    save.board = { places: { victor: ['x', 1], moon: [1, 2] }, strings: [['Joshua'], ['Joshua', 'moon'], 'no'] }
    saved.set(SAVE_KEY, JSON.stringify(save))
    const store = freshStore()
    expect(store.best).toEqual({ study: 3000 })
    expect(store.strings).toEqual([])
    expect(store.cardAt('victor')).toEqual([715, 340])
  })

  it('remembers each ending once, newest last', () => {
    const store = finishStudy(3000)
    store.reachEnding('free')
    store.reachEnding('half')
    store.reachEnding('free')
    store.go('levels')
    expect(freshStore().endings).toEqual(['half', 'free'])
    store.reset()
    expect(freshStore().endings).toEqual([])
  })

  it('erases everything on a reset', () => {
    const store = finishStudy(5000)
    store.reset()
    expect(store).toMatchObject({ stage: 'title', found: [], canContinue: false, best: {} })
    expect(freshStore().isUnlocked(KITCHEN)).toBe(false)
  })

  it.each(['not json', 'null', '{"version":1}', '{"version":3,"stage":"nowhere","levelId":"study","found":[]}', '{"version":3,"stage":"search","levelId":"moon","found":[]}'])(
    'ignores a bad or old save: %s',
    (raw) => {
      saved.set(SAVE_KEY, raw)
      expect(freshStore().canContinue).toBe(false)
    },
  )

  it('still works when storage is blocked', () => {
    const blocked = () => { throw new Error('blocked') }
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked })
    const store = freshStore()
    store.play(STUDY)
    expect(store.stage).toBe('intro')
  })
})
