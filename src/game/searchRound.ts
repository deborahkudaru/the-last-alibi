import type { EndingId, Target } from '../levels/types'

export const LIST_SLOTS = 6
export const COMBO_WINDOW = 6 // seconds between finds
export const MAX_COMBO = 5
export const MISS_PENALTY = 50
export const NOISE_PENALTY = 150
export const PAR_TIME = 120 // seconds until the time bonus is gone
const FINGER_PADDING = 16

export type TapResult =
  | { type: 'found'; target: Target; points: number; combo: number }
  | { type: 'miss' }

/** The rules of a hidden-object search, with no graphics in it. */
export class SearchRound {
  /** What the player is looking for now. A finished slot with nothing left to add becomes null. */
  listed: (Target | null)[]
  score = 0
  combo = 0
  found = 0
  readonly total: number
  private readonly all: Target[]
  private waiting: Target[]
  private lastFind = Number.NEGATIVE_INFINITY

  constructor(targets: Target[]) {
    this.total = targets.length
    // Copies, because objects can be moved during a round.
    this.all = targets.map((target) => ({ ...target }))
    this.listed = this.all.slice(0, LIST_SLOTS)
    this.waiting = this.all.slice(LIST_SLOTS)
  }

  get done() {
    return this.found === this.total
  }

  move(id: string, x: number, y: number) {
    const target = this.all.find((t) => t.id === id)
    if (target) Object.assign(target, { x, y })
  }

  /** The closest listed target under a tap, with some forgiveness for fingers. */
  hit(x: number, y: number): Target | undefined {
    let best: Target | undefined
    let bestDistance = Infinity
    for (const target of this.listed) {
      if (!target) continue
      const distance = Math.min(...[target, ...(target.also ?? [])].map((spot) => Math.hypot(spot.x - x, spot.y - y)))
      if (distance <= target.size / 2 + FINGER_PADDING && distance < bestDistance) {
        best = target
        bestDistance = distance
      }
    }
    return best
  }

  /** Touching something while somebody is listening. Costs points, and nothing is picked up. */
  makeNoise() {
    this.combo = 0
    this.score = Math.max(0, this.score - NOISE_PENALTY)
  }

  tap(x: number, y: number, now: number): TapResult {
    const target = this.hit(x, y)
    if (!target) {
      this.combo = 0
      this.score = Math.max(0, this.score - MISS_PENALTY)
      return { type: 'miss' }
    }
    this.combo = now - this.lastFind <= COMBO_WINDOW ? Math.min(this.combo + 1, MAX_COMBO) : 1
    this.lastFind = now
    const points = 100 * this.combo
    this.score += points
    this.found++
    this.listed[this.listed.indexOf(target)] = this.waiting.shift() ?? null
    return { type: 'found', target, points, combo: this.combo }
  }
}

export const timeBonus = (seconds: number) => Math.max(0, Math.ceil(PAR_TIME - seconds)) * 10

export const stars = (score: number) => (score >= 5000 ? 3 : score >= 3000 ? 2 : 1)

/** However well the search went, a bad ending cannot earn every star. */
export const ENDING_STARS: Record<EndingId, number> = { whole: 3, half: 2, free: 1 }
