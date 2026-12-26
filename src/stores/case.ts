import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { type CardId, DEDUCTIONS, findDeduction, PEOPLE, START_AT } from '../data/board'
import { EVIDENCE, isEvidenceId, type EvidenceId } from '../data/evidence'
import { evidenceBefore, evidenceIn, findLevel, LEVELS, neighbours } from '../levels'
import type { EndingId, Level } from '../levels/types'
import { countEvent } from '../visits'

export const SAVE_KEY = 'the-last-alibi:save'

const STAGES = ['title', 'levels', 'intro', 'search', 'closeUp', 'interrogation', 'accusation', 'epilogue', 'results', 'replay', 'board'] as const
export type Stage = (typeof STAGES)[number]

interface Save {
  version: 3
  stage: Stage
  levelId: string
  found: EvidenceId[]
  scores: { search: number; interrogation: number }
  /** Best total for each finished level. */
  best: Record<string, number>
  board: Board
  /** Endings of the last chapter that the player has seen, newest last. */
  endings: EndingId[]
}

interface Board {
  /** Only cards the player has moved. */
  places: Partial<Record<CardId, [number, number]>>
  strings: [CardId, CardId][]
}

const isCard = (value: unknown): value is CardId => typeof value === 'string' && Object.hasOwn(START_AT, value)

function loadBoard(raw: { places?: unknown; strings?: unknown } | undefined): Board {
  const places = Object.entries(raw?.places ?? {}).filter(
    ([id, at]) => isCard(id) && Array.isArray(at) && at.length === 2 && at.every((n) => Number.isFinite(n)),
  )
  const strings = Array.isArray(raw?.strings)
    ? raw.strings.filter((pair) => Array.isArray(pair) && pair.length === 2 && pair.every(isCard) && pair[0] !== pair[1])
    : []
  return { places: Object.fromEntries(places) as Board['places'], strings }
}

const isEnding = (value: unknown): value is EndingId => ['whole', 'half', 'free'].includes(value as string)

const points = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : 0)

function load(): Save | null {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null')
    const scores = { search: points(raw?.scores?.search), interrogation: points(raw?.scores?.interrogation) }

    // Before there were levels, the whole game was the study.
    if (raw?.version === 2 && raw.stage === 'results') {
      const study = LEVELS[0]!
      return {
        version: 3, stage: 'levels', levelId: study.id, found: evidenceIn(study), scores,
        best: { [study.id]: scores.search + scores.interrogation }, board: loadBoard(undefined), endings: [],
      }
    }

    // Other old or damaged saves are ignored, so they can never break the game.
    if (raw?.version !== 3 || !STAGES.includes(raw.stage) || !findLevel(raw.levelId) || !Array.isArray(raw.found)) return null
    const best = Object.entries(raw.best ?? {}).filter(([id, score]) => findLevel(id) && points(score) > 0)
    return {
      version: 3,
      stage: raw.stage,
      levelId: raw.levelId,
      found: [...new Set<EvidenceId>(raw.found.filter(isEvidenceId))],
      scores,
      best: Object.fromEntries(best) as Record<string, number>,
      board: loadBoard(raw.board),
      endings: Array.isArray(raw.endings) ? [...new Set<EndingId>(raw.endings.filter(isEnding))] : [],
    }
  } catch {
    return null
  }
}

export const useCaseStore = defineStore('case', () => {
  const saved = ref(load())
  const stage = ref<Stage>('title')
  const levelId = ref(saved.value?.levelId ?? LEVELS[0]!.id)
  const found = ref<EvidenceId[]>([])
  const scores = ref({ search: 0, interrogation: 0 })
  const best = ref<Record<string, number>>({ ...saved.value?.best })
  const board = ref<Board>({ places: { ...saved.value?.board.places }, strings: [...(saved.value?.board.strings ?? [])] })

  const endings = ref<EndingId[]>([...(saved.value?.endings ?? [])])
  /** The ending reached most recently. */
  const finale = computed(() => {
    const id = endings.value.at(-1)
    return id && level.value.accusation?.finale?.[id]
  })

  const level = computed<Level>(() => findLevel(levelId.value) ?? LEVELS[0]!)
  const nextLevel = computed(() => neighbours(level.value).next)
  const notebook = computed(() => found.value.map((id) => ({ id, ...EVIDENCE[id] })))
  const total = computed(() => scores.value.search + scores.value.interrogation)
  const canContinue = computed(() => saved.value !== null && saved.value.stage !== 'title')

  function isUnlocked(target: Level) {
    const { previous } = neighbours(target)
    return !previous || best.value[previous.id] !== undefined
  }

  /** The first suspect who can be questioned and has not been. */
  const nextUp = computed(() => LEVELS.find((l) => best.value[l.id] === undefined && isUnlocked(l)))

  // The board holds everything from finished chapters, plus whatever is in the notebook now.
  const strings = computed(() => board.value.strings.filter((pair) => pair.every((id) => boardCards.value.includes(id))))
  const boardCards = computed<CardId[]>(() => {
    const finished = LEVELS.filter((l) => best.value[l.id] !== undefined).flatMap(evidenceIn)
    return [...PEOPLE, ...new Set<EvidenceId>(['victor', ...finished, ...found.value])]
  })
  const hasString = (a: CardId, b: CardId) => board.value.strings.some((pair) => pair.includes(a) && pair.includes(b))
  const canProve = (after?: string) => after === undefined || best.value[after] !== undefined
  const provable = computed(() =>
    DEDUCTIONS.filter((d) => canProve(d.after) && d.between.every((id) => boardCards.value.includes(id))),
  )
  const openDeductions = computed(() => provable.value.filter((d) => !hasString(...d.between)))
  const provenCount = computed(() => provable.value.length - openDeductions.value.length)

  function isProven(a: CardId, b: CardId) {
    const deduction = findDeduction(a, b)
    return deduction !== undefined && canProve(deduction.after)
  }

  const cardAt = (id: CardId): [number, number] => board.value.places[id] ?? START_AT[id]

  /** Does not save, because it runs many times during a drag. Call save when the card is dropped. */
  function moveCard(id: CardId, x: number, y: number) {
    board.value.places[id] = [x, y]
  }

  function addString(a: CardId, b: CardId) {
    if (a === b || hasString(a, b)) return
    board.value.strings.push([a, b])
    save()
  }

  function cutString(a: CardId, b: CardId) {
    board.value.strings = board.value.strings.filter((pair) => !(pair.includes(a) && pair.includes(b)))
    save()
  }

  function save() {
    saved.value = {
      version: 3, stage: stage.value, levelId: levelId.value,
      found: [...found.value], scores: { ...scores.value }, best: { ...best.value },
      board: { places: { ...board.value.places }, strings: [...board.value.strings] },
      endings: [...endings.value],
    }
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saved.value))
    } catch {
      // Private browsing can block storage. The game still works, it just will not be saved.
    }
  }

  function go(next: Stage) {
    if (next === 'results') {
      best.value[levelId.value] = Math.max(total.value, best.value[levelId.value] ?? 0)
      countStep('finished', level.value)
    }
    stage.value = next
    save()
  }

  /** Numbered, so the counter lists the suspects in order. */
  function countStep(step: 'started' | 'finished', target: Level) {
    const number = LEVELS.indexOf(target) + 1
    countEvent(`${step}-${number}-${target.id}`, `Suspect ${number}: ${step}`)
  }

  /** Starts a level from its opening, with everything found in earlier levels. */
  function play(target: Level) {
    if (!isUnlocked(target)) return
    levelId.value = target.id
    found.value = evidenceBefore(target)
    scores.value = { search: 0, interrogation: 0 }
    countStep('started', target)
    go('intro')
  }

  function reachEnding(id: EndingId) {
    countEvent(`ending-${id}`, `Reached the ending: ${id}`)
    endings.value = [...endings.value.filter((seen) => seen !== id), id]
  }

  /** What really happened. Only offered to players who already know. */
  const canReplay = computed(() => endings.value.includes('whole'))
  let replayFrom: Stage = 'levels'
  function startReplay() {
    replayFrom = stage.value
    go('replay')
  }
  const endReplay = () => go(replayFrom)

  function addEvidence(id: EvidenceId) {
    if (found.value.includes(id)) return
    found.value.push(id)
    save()
  }

  function reset() {
    levelId.value = LEVELS[0]!.id
    found.value = []
    scores.value = { search: 0, interrogation: 0 }
    best.value = {}
    board.value = { places: {}, strings: [] }
    endings.value = []
    go('title')
  }

  function resume() {
    if (!saved.value) return
    // Between suspects, go straight to the next one instead of back to the list.
    if (['results', 'levels'].includes(saved.value.stage) && nextUp.value) return play(nextUp.value)
    found.value = [...saved.value.found]
    scores.value = { ...saved.value.scores }
    stage.value = saved.value.stage === 'results' ? 'levels' : saved.value.stage
  }

  return {
    stage, level, nextLevel, found, scores, best, notebook, total, canContinue,
    nextUp, boardCards, strings, openDeductions, provenCount, isProven, cardAt, moveCard, addString, cutString, save,
    endings, finale, reachEnding, canReplay, startReplay, endReplay, isUnlocked, go, play, addEvidence, reset, resume,
  }
})
