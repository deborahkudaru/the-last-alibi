import { watch } from 'vue'
import { settings } from '../settings'

/** Every sound is synthesised, so there are no audio files to load or license. */

let context: AudioContext | undefined
let ambience: GainNode
let effects: GainNode
let noiseBuffer: AudioBuffer
let weather: 'wind' | 'rain' = 'wind'
let outside: { wind: GainNode; rain: GainNode } | undefined

function applyVolumes() {
  if (!context) return
  const level = (percent: number) => (settings.muted ? 0 : percent / 100)
  ambience.gain.setTargetAtTime(level(settings.ambience), context.currentTime, 0.05)
  effects.gain.setTargetAtTime(level(settings.effects), context.currentTime, 0.05)
}
watch(settings, applyVolumes)

/** Browsers only allow sound after a tap, so call this from a click handler. */
export function startAudio() {
  if (context) return void context.resume()
  try {
    context = new AudioContext()
  } catch {
    return
  }
  ambience = new GainNode(context, { gain: 0 })
  effects = new GainNode(context, { gain: 0 })
  ambience.connect(context.destination)
  effects.connect(context.destination)
  applyVolumes()

  noiseBuffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate)
  const data = noiseBuffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

  startAmbience(context)
}

/** What is outside, for the whole of a story. */
export function setWeather(now: 'wind' | 'rain') {
  weather = now
  if (!context || !outside) return
  outside.wind.gain.setTargetAtTime(now === 'wind' ? 0.05 : 0, context.currentTime, 0.4)
  outside.rain.gain.setTargetAtTime(now === 'rain' ? 0.045 : 0, context.currentTime, 0.4)
}

function startAmbience(ctx: AudioContext) {
  // Harmattan wind: filtered noise that slowly swells.
  const wind = ctx.createBufferSource()
  wind.buffer = noiseBuffer
  wind.loop = true
  const filter = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 420, Q: 1.4 })
  const level = new GainNode(ctx, { gain: 0 })
  const swell = new OscillatorNode(ctx, { frequency: 0.09 })
  swell.connect(new GainNode(ctx, { gain: 220 })).connect(filter.frequency)
  wind.connect(filter).connect(level).connect(ambience)
  wind.start()
  swell.start()

  // Rain on a roof: the same noise, higher and steady.
  const drops = ctx.createBufferSource()
  drops.buffer = noiseBuffer
  drops.loop = true
  drops.playbackRate.value = 0.8
  const rain = new GainNode(ctx, { gain: 0 })
  drops.connect(new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 2600, Q: 0.5 })).connect(rain).connect(ambience)
  drops.start()
  outside = { wind: level, rain }
  setWeather(weather)

  // A low, slightly out-of-tune drone.
  for (const frequency of [55, 55.6, 82.2]) {
    const drone = new OscillatorNode(ctx, { type: 'triangle', frequency })
    drone.connect(new GainNode(ctx, { gain: 0.035 })).connect(ambience)
    drone.start()
  }
}

interface Tone { type?: OscillatorType; gain?: number; to?: number; delay?: number }

function tone(frequency: number, length: number, { type = 'sine', gain = 0.2, to, delay = 0 }: Tone = {}) {
  if (!context || settings.muted) return
  const start = context.currentTime + delay
  const osc = new OscillatorNode(context, { type, frequency })
  if (to) osc.frequency.exponentialRampToValueAtTime(to, start + length)
  const envelope = new GainNode(context, { gain: 0 })
  envelope.gain.setValueAtTime(0, start)
  envelope.gain.linearRampToValueAtTime(gain, start + 0.008)
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + length)
  osc.connect(envelope).connect(effects)
  osc.start(start)
  osc.stop(start + length + 0.05)
}

function noise(length: number, frequency: number, gain = 0.2, delay = 0) {
  if (!context || settings.muted) return
  const start = context.currentTime + delay
  const source = new AudioBufferSourceNode(context, { buffer: noiseBuffer })
  const envelope = new GainNode(context, { gain })
  envelope.gain.setValueAtTime(gain, start)
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + length)
  source.connect(new BiquadFilterNode(context, { type: 'lowpass', frequency })).connect(envelope).connect(effects)
  source.start(start, Math.random() * 2, length + 0.05)
}

const SCALE = [523, 587, 698, 784, 1047]

export const sfx = {
  found(combo: number) {
    const note = SCALE[Math.min(combo, SCALE.length) - 1] ?? 523
    tone(note, 0.25, { type: 'triangle', gain: 0.22 })
    tone(note * 1.5, 0.4, { type: 'sine', gain: 0.14, delay: 0.07 })
  },
  miss() {
    tone(150, 0.18, { type: 'square', gain: 0.07, to: 90 })
  },
  evidence() {
    ;[392, 466, 587, 784].forEach((f, i) => tone(f, 0.7, { type: 'triangle', gain: 0.13, delay: i * 0.09 }))
    noise(0.5, 900, 0.08)
  },
  hint() {
    tone(880, 0.5, { gain: 0.1, to: 1320 })
  },
  letter(who: string) {
    tone({ Joshua: 190, Abigail: 330, Emmanuel: 110, Elizabeth: 270, Dapo: 170, Gbenga: 105, Yinka: 295, Risikat: 255, Simi: 420, 'A small voice': 420, You: 150 }[who] ?? 240, 0.035, { type: 'square', gain: 0.022 })
  },
  sting() {
    for (const f of [98, 104, 147, 208]) tone(f, 1.8, { type: 'sawtooth', gain: 0.08 })
    noise(0.8, 1800, 0.25)
  },
  slam() {
    tone(110, 0.6, { gain: 0.5, to: 32 })
    noise(0.35, 2600, 0.45)
    tone(622, 0.9, { type: 'sawtooth', gain: 0.06, delay: 0.04 })
    tone(740, 0.9, { type: 'sawtooth', gain: 0.06, delay: 0.04 })
  },
  powerDown() {
    tone(140, 1.3, { type: 'sawtooth', gain: 0.14, to: 24 })
    noise(0.2, 700, 0.3)
  },
  powerUp() {
    for (let i = 0; i < 5; i++) noise(0.09, 320, 0.35, i * 0.13)
    tone(40, 1.4, { type: 'sawtooth', gain: 0.1, to: 120, delay: 0.3 })
  },
  gust() {
    noise(2.2, 1100, 0.5)
    tone(110, 0.4, { gain: 0.4, to: 40 })
  },
  door() {
    noise(0.25, 900, 0.5)
    tone(90, 0.35, { gain: 0.45, to: 35 })
  },
  steps() {
    for (let i = 0; i < 6; i++) {
      const near = 0.35 + 0.65 * Math.sin(((i + 1) / 7) * Math.PI)
      noise(0.09, 420, 0.5 * near, i * 0.55)
      tone(72, 0.14, { gain: 0.35 * near, to: 40, delay: i * 0.55 })
    }
  },
  match() {
    noise(0.4, 6000, 0.16)
  },
  sizzle() {
    noise(2.6, 7000, 0.2)
    for (let i = 0; i < 9; i++) noise(0.05, 5200, 0.22, 0.12 + i * 0.21 + Math.random() * 0.12)
  },
  /** Ice cubes knocking together. */
  clink() {
    for (const delay of [0, 0.05]) tone(1900 + Math.random() * 1100, 0.09, { type: 'triangle', gain: 0.06, delay })
    noise(0.07, 6500, 0.09)
  },
  pop() {
    noise(0.07, 5200, 0.45)
    tone(420, 0.09, { type: 'triangle', gain: 0.2, to: 120 })
  },
  dig() {
    noise(0.16, 4200, 0.14)
  },
  scream() {
    tone(640, 0.7, { type: 'sawtooth', gain: 0.13, to: 1480 })
    tone(668, 0.7, { type: 'sawtooth', gain: 0.1, to: 1390 })
    tone(1480, 1.3, { type: 'sawtooth', gain: 0.13, to: 520, delay: 0.6 })
    tone(1390, 1.3, { type: 'sawtooth', gain: 0.1, to: 470, delay: 0.6 })
    noise(1.6, 3000, 0.1, 0.2)
    tone(55, 2.4, { gain: 0.4, to: 30 })
  },
  creak() {
    noise(0.08, 1800, 0.25)
    tone(150, 0.55, { type: 'sawtooth', gain: 0.035, to: 235, delay: 0.08 })
    tone(228, 0.3, { type: 'sawtooth', gain: 0.025, to: 170, delay: 0.5 })
  },
  lamp() {
    noise(0.05, 3200, 0.3)
    tone(70, 0.9, { gain: 0.3, to: 38, delay: 0.03 })
    tone(120, 1.6, { type: 'sawtooth', gain: 0.012, delay: 0.08 })
  },
  wipe() {
    noise(0.12, 2400, 0.05)
  },
  star(index: number) {
    tone(523 * (1 + index * 0.25), 0.7, { type: 'triangle', gain: 0.2 })
  },
}
