<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { paintedRoom } from '../art/painted'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()

type Box = [left: number, top: number, right: number, bottom: number]
interface Shot { id: string; time: string; alt: string; pot: Box; right: string; known: { at: Box; text: string }[] }
/** The same gate, twice. One thing in the second picture cannot be true. */
const SHOTS: Shot[] = [
  {
    id: 'halima', time: '6:50 pm', alt: 'The gate at 6:50. A small red car, a black car, and a broken flowerpot.', pot: [335, 215, 545, 345],
    right: 'Broken at ten to seven. Now look for it in the other picture.',
    known: [
      { at: [128, 160, 380, 335], text: "Halima's car. She cannot be in both of them. But that proves nothing." },
      { at: [545, 145, 955, 415], text: 'The black car. It is in both of them.' },
    ],
  },
  {
    id: 'kene', time: '8:31 pm', alt: 'The gate at 8:31. Kene beside the wheel of the black car, and a flowerpot.', pot: [68, 0, 240, 205],
    right: 'There it is, without one scratch. And in the other picture?',
    known: [
      { at: [600, 205, 885, 510], text: '"Yes, that is me," says Kene. "Look at something else."' },
      { at: [330, 20, 955, 420], text: 'The same car, and the same wheel. It is not the car.' },
      { at: [440, 20, 480, 110], text: 'The garden lamp is on in both of them.' },
    ],
  },
]

const seen = ref<string[]>([])
const finished = ref(false)
const message = ref('Kene: "That is the picture that put me in the gatehouse. Look again." Tap what does not match.')
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))

const inside = ([left, top, right, bottom]: Box, x: number, y: number) => x >= left && x <= right && y >= top && y <= bottom

function tap(shot: Shot, event: MouseEvent) {
  if (finished.value) return
  const box = (event.currentTarget as Element).getBoundingClientRect()
  const x = ((event.clientX - box.left) / box.width) * 960
  const y = ((event.clientY - box.top) / box.height) * 540
  if (inside(shot.pot, x, y)) {
    if (seen.value.includes(shot.id)) return
    seen.value.push(shot.id)
    sfx.found(seen.value.length)
    message.value = shot.right
    if (seen.value.length === SHOTS.length) finish()
    return
  }
  sfx.miss()
  message.value = shot.known.find(({ at }) => inside(at, x, y))?.text ?? 'That part is the same in both of them.'
}

function finish() {
  if (finished.value) return
  finished.value = true
  seen.value = SHOTS.map(({ id }) => id)
  timer = setTimeout(() => {
    sfx.sting()
    message.value = 'A broken flowerpot does not mend itself. "The night before," says Kene. "I have been telling you the whole night."'
    timer = setTimeout(() => emit('done'), 5200)
  }, 700)
}
const ring = ([left, top, right, bottom]: Box) => ({ cx: (left + right) / 2, cy: (top + bottom) / 2, rx: (right - left) / 2, ry: (bottom - top) / 2 })
</script>

<template>
  <main class="relative flex h-dvh flex-col items-center justify-center gap-4 p-4 short:gap-2 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Two pictures</h1>
      <p class="mt-1 min-h-[3em] max-w-3xl text-balance max-sm:min-h-[4.5em] short:mt-0 short:min-h-0 short:text-sm short:leading-tight" aria-live="polite">{{ message }}</p>
    </div>
    <div class="grid w-[min(78rem,100%,calc((100dvh-14rem)*32/9))] grid-cols-2 gap-3 max-sm:w-full max-sm:grid-cols-1 short:w-[min(100%,calc((100dvh-9rem)*32/9))] short:gap-2">
      <svg v-for="shot in SHOTS" :key="shot.id" viewBox="0 0 960 540" role="img" :aria-label="shot.alt" class="w-full cursor-pointer rounded-[3px] border border-edge select-none" @click="tap(shot, $event)">
        <image :href="paintedRoom(`closeup-camera-${shot.id}`)" width="960" height="540" />
        <path v-if="finished" d="M0 0h960v540H0z" fill="#04070d" opacity=".25" />
        <ellipse v-if="seen.includes(shot.id)" v-bind="ring(shot.pot)" class="ring" fill="none" stroke="#ff4a62" stroke-width="9" />
        <rect x="16" y="462" width="196" height="62" fill="#080c12" opacity=".85" />
        <text x="114" y="507" text-anchor="middle" font-family="Alegreya, Georgia, serif" font-weight="bold" font-size="42" fill="#b5cfe2">{{ shot.time }}</text>
      </svg>
    </div>
    <!-- For anyone who cannot see the pictures well. -->
    <button type="button" class="btn" :class="{ invisible: finished }" @click="finish">Show me</button>
  </main>
</template>

<style scoped>
/* Drawn round it, like a pen. */
.ring { stroke-dasharray: 900; animation: draw 0.6s ease-out both; }
@keyframes draw { from { stroke-dashoffset: 900; } }
@media (prefers-reduced-motion: reduce) { .ring { animation: none; } }
</style>
