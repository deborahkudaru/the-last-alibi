import { onScopeDispose, reactive, watch } from 'vue'
import type { Mood } from '../levels/types'

/** Everything about a face that can move, as numbers, so any expression can blend into any other. */
export interface FaceShape {
  /** Heights of the inner end, middle and outer end of the eyebrows. Up is negative. */
  browIn: number
  browMid: number
  browOut: number
  /** How far the upper eyelid comes down: 0 is wide open and 1 is shut. */
  lid: number
  lookX: number
  lookY: number
  /** The mouth: half its width, how far the corners rise, how far it opens, and how much teeth shows. */
  wide: number
  corner: number
  open: number
  teeth: number
}

const MOODS: Record<Mood, FaceShape> = {
  calm: { browIn: 0, browMid: -6, browOut: 1, lid: 0.18, lookX: 0, lookY: 0, wide: 23, corner: 2, open: 0, teeth: 0 },
  nervous: { browIn: -10, browMid: -9, browOut: 5, lid: 0.08, lookX: 5, lookY: 1, wide: 20, corner: -3, open: 1, teeth: 0 },
  angry: { browIn: 11, browMid: 0, browOut: -7, lid: 0.26, lookX: 0, lookY: 0, wide: 25, corner: -6, open: 6, teeth: 1 },
  shocked: { browIn: -17, browMid: -24, browOut: -11, lid: -0.12, lookX: 0, lookY: 0, wide: 14, corner: -2, open: 19, teeth: 0.3 },
  broken: { browIn: -13, browMid: -8, browOut: 8, lid: 0.42, lookX: -2, lookY: 5, wide: 21, corner: -9, open: 1, teeth: 0 },
}

/** How the lips move for a letter: how open, and how much wider or narrower. */
function lips(letter: string): [open: number, wide: number] {
  if ('aA'.includes(letter)) return [13, 2]
  if ('eEiIyY'.includes(letter)) return [7, 5]
  if ('oOuUwW'.includes(letter)) return [10, -8]
  if ('mMbBpP'.includes(letter)) return [0, -1]
  if ('fFvV'.includes(letter)) return [2, 1]
  if (/[a-z]/i.test(letter)) return [5, 1]
  return [0, 0]
}

interface Options {
  mood: () => Mood
  /** The words said so far. The lips follow the last letter. */
  speech: () => string
  /** From 0, at ease, to 1, falling apart. */
  stress: () => number
  /** Off for faces that are only pictures, such as on the board. */
  alive: () => boolean
}

export interface Body {
  /** 0 to 1, for shoulders and chest. */
  breath: number
  tilt: number
  nod: number
  swallow: number
  /** How far each drop of sweat has run, from 0 to 1. */
  sweat: number[]
  /** Where the hanging lamp is in its swing, from -1 to 1. */
  lamp: number
}

const between = (low: number, high: number) => low + Math.random() * (high - low)

export function useLivingFace({ mood, speech, stress, alive }: Options) {
  const face = reactive<FaceShape>({ ...MOODS[mood()] })
  const body = reactive<Body>({ breath: 0, tilt: 0, nod: 0, swallow: 0, sweat: [0.3, 0.55], lamp: 0 })
  if (!alive()) {
    watch(mood, (next) => Object.assign(face, MOODS[next]))
    return { face, body }
  }

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const keys = Object.keys(face) as (keyof FaceShape)[]
  /** The expression without blinks or speech, which are added on top. */
  const base: FaceShape = { ...face }
  let shape: [number, number] = [0, 0]
  let lipOpen = 0
  let lipWide = 0
  let quietAt = 0
  let blinkAt = 1.2
  let glanceAt = 2
  let glance: [number, number] = [0, 0]
  let swallowAt = 5
  let phase = 0
  let time = 0
  let last = 0
  let frame = 0

  watch(speech, (said, before) => {
    if (said.length <= (before?.length ?? 0) || !said) return
    shape = lips(said.at(-1)!)
    quietAt = time + 0.14
  })
  watch(mood, () => {
    // People blink when something hits them.
    blinkAt = Math.min(blinkAt, time + 0.05)
    glance = [0, 0]
    glanceAt = time + 1.5
  })

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const elapsed = Math.min((now - (last || now)) / 1000, 0.1)
    last = now
    time += elapsed
    const worry = stress()
    const towards = (from: number, to: number, speed: number) => from + (to - from) * (1 - Math.exp(-elapsed * speed))

    for (const key of keys) base[key] = towards(base[key], MOODS[mood()][key], 9)

    // Worried people cannot hold your eye.
    if (time > glanceAt) {
      const away = Math.random() < 0.35 + worry * 0.35
      glance = away ? [between(4, 9) * (Math.random() < 0.5 ? -1 : 1), between(-2, 4)] : [between(-1, 1), between(-1, 1)]
      glanceAt = time + (away ? between(0.35, 1.1) : between(1.2, 3.6 - worry * 1.8))
    }
    face.lookX = towards(face.lookX, base.lookX * 0.4 + glance[0], 26)
    face.lookY = towards(face.lookY, base.lookY + glance[1], 26)

    // A blink takes about a sixth of a second.
    const blink = time - blinkAt
    if (blink > 0.17) blinkAt = time + (Math.random() < 0.15 ? 0.12 : between(1.6, 5 - worry * 2.4))
    const shut = blink > 0 && blink < 0.17 ? Math.sin((blink / 0.17) * Math.PI) : 0
    face.lid = base.lid + (1 - base.lid) * shut

    if (time > quietAt) shape = [0, 0]
    lipOpen = towards(lipOpen, shape[0], 24)
    lipWide = towards(lipWide, shape[1], 24)
    face.open = Math.max(base.open * (time > quietAt ? 1 : 0.45), 0) + lipOpen
    face.wide = base.wide + lipWide
    face.corner = base.corner
    face.teeth = Math.max(base.teeth, Math.min(1, lipOpen / 9))
    face.browIn = base.browIn - lipOpen * 0.12
    face.browMid = base.browMid - lipOpen * 0.16
    face.browOut = base.browOut

    const swallowing = time - swallowAt
    if (swallowing > 0.6) swallowAt = time + between(4, 13 - worry * 8)
    body.swallow = swallowing > 0 && swallowing < 0.6 ? Math.sin((swallowing / 0.6) * Math.PI) : 0

    if (still) return
    phase += elapsed * (1.3 + worry * 2.2)
    body.breath = (Math.sin(phase) + 1) / 2
    body.tilt = Math.sin(time * 0.43) * 0.9 + Math.sin(time * 1.1) * 0.35 + face.lookX * 0.09
    body.nod = towards(body.nod, base.lookY * 0.7 + lipOpen * 0.16, 7)
    body.lamp = Math.sin(time * 0.8)
    body.sweat.forEach((run, i) => (body.sweat[i] = (run + elapsed * (0.1 + i * 0.035)) % 1))
  }
  frame = requestAnimationFrame(tick)
  onScopeDispose(() => cancelAnimationFrame(frame))

  return { face, body }
}
