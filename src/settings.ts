import { reactive, watch } from 'vue'

const KEY = 'the-last-alibi:settings'

export const TEXT_SPEEDS = { normal: 26, fast: 11, instant: 0 } // milliseconds per letter
export type TextSpeed = keyof typeof TEXT_SPEEDS

export interface Settings {
  muted: boolean
  /** Volumes run from 0 to 100. */
  ambience: number
  effects: number
  textSpeed: TextSpeed
  shake: boolean
  /** On a phone, play with the screen turned sideways. */
  sideways: boolean
}

const volume = (value: unknown, fallback: number) =>
  typeof value === 'number' && value >= 0 && value <= 100 ? value : fallback

/** Fills in anything missing or damaged with the default. */
export function parseSettings(raw: string | null, prefersCalm = false): Settings {
  let saved: Partial<Record<keyof Settings, unknown>> = {}
  try {
    saved = JSON.parse(raw ?? '{}') ?? {}
  } catch {
    // Damaged settings: use the defaults.
  }
  return {
    muted: saved.muted === true,
    ambience: volume(saved.ambience, 70),
    effects: volume(saved.effects, 80),
    textSpeed: Object.hasOwn(TEXT_SPEEDS, String(saved.textSpeed)) ? (saved.textSpeed as TextSpeed) : 'normal',
    shake: typeof saved.shake === 'boolean' ? saved.shake : !prefersCalm,
    sideways: saved.sideways !== false,
  }
}

function read(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

const prefersCalm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const settings = reactive(parseSettings(read(), prefersCalm))

watch(settings, () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings))
  } catch {
    // Storage is blocked. The settings still apply until the page closes.
  }
})
