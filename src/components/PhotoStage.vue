<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { paintedRoom } from '../art/painted'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()

type Box = [left: number, top: number, right: number, bottom: number]
/** The one who does not match, and what can be said about some of the others. */
const ODD: Box = [752, 78, 836, 198]
const KNOWN: { at: Box; text: string }[] = [
  { at: [355, 192, 552, 532], text: 'Gbenga, right in the middle, just as he said. Pink cap.' },
  { at: [168, 46, 226, 140], text: 'Risikat, singing. Pink gele.' },
  { at: [234, 60, 282, 138], text: 'The man with the trumpet. He is only working here.' },
  { at: [444, 60, 524, 142], text: 'The cake. Nobody has cut it yet.' },
]
const inside = ([left, top, right, bottom]: Box, { x, y }: Point) => x >= left && x <= right && y >= top && y <= bottom
interface Point { x: number; y: number }

/** What the glass is over, and where it is drawn. A finger would hide it, so by touch it floats above. */
const focus = ref<Point>({ x: 300, y: 300 })
const glass = ref<Point>({ x: 300, y: 300 })
/** Bigger on a small screen, so people are never too small to see. */
const size = ref({ r: 100, zoom: 2.4 })
const found = ref(false)
const message = ref('Green lace, pink heads. Everybody wore the same. Move the glass and find the one who did not.')
let press: { x: number; y: number; moved: boolean } | null = null
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))

const picture = computed(() => {
  const { r, zoom } = size.value
  return { x: glass.value.x - focus.value.x * zoom, y: glass.value.y - focus.value.y * zoom, w: 960 * zoom, h: 540 * zoom, r }
})

function follow(event: PointerEvent) {
  if (found.value) return
  const box = (event.currentTarget as Element).getBoundingClientRect()
  const unit = 960 / box.width
  size.value = { r: Math.max(100, 64 * unit), zoom: Math.max(2.4, 1.25 * unit) }
  const at = { x: (event.clientX - box.left) * unit, y: (event.clientY - box.top) * unit }
  if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8) press.moved = true
  focus.value = at
  glass.value = event.pointerType === 'mouse' ? at : besideFinger(at)
}

/** Above the finger. Near the top there is no room for that, so it slides towards the middle and stays whole. */
function besideFinger({ x, y }: Point): Point {
  const { r } = size.value
  const away = r * 1.15
  const top = Math.max(r, y - away)
  const aside = Math.sqrt(Math.max(0, away ** 2 - (y - top) ** 2))
  return { x: Math.min(960 - r, Math.max(r, x + (x > 480 ? -aside : aside))), y: top }
}

function down(event: PointerEvent) {
  press = { x: event.clientX, y: event.clientY, moved: false }
  follow(event)
}

function up() {
  // Dragging is only looking. A tap or a click is an answer.
  if (press && !press.moved) check()
  press = null
}

function check() {
  if (found.value) return
  const at = focus.value
  if (inside(ODD, at)) return finish()
  sfx.miss()
  message.value = KNOWN.find((one) => inside(one.at, at))?.text ?? (at.y < 170 ? 'Nobody is there. Keep looking.' : 'Green lace, pink head, dancing. That one matches.')
}

function finish() {
  if (found.value) return
  found.value = true
  focus.value = { x: 794, y: 140 }
  glass.value = { x: 480, y: 270 }
  size.value = { r: 236, zoom: 3.7 }
  message.value = 'A white scarf, not a pink gele. And look at those shoes.'
  sfx.sting()
  timer = setTimeout(() => emit('done'), 3600)
}
</script>

<template>
  <main class="flex h-dvh flex-col items-center justify-center gap-4 relative p-4 short:gap-2 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">9:36. The big photo</h1>
      <p class="mt-1 max-sm:min-h-[3em] short:mt-0 short:text-sm short:leading-tight" aria-live="polite">{{ message }}</p>
    </div>
    <svg
      viewBox="0 0 960 540"
      class="w-[min(60rem,100%,calc((100dvh-13rem)*16/9))] shrink-0 cursor-none touch-none rounded-[3px] border border-edge select-none short:w-[calc((100dvh-8rem)*16/9)]"
      role="img"
      aria-label="A crowded dance floor in green lace and pink headwear. One person is different."
      @pointerdown="down"
      @pointermove="follow"
      @pointerup="up"
    >
      <defs><clipPath id="glass"><circle :cx="glass.x" :cy="glass.y" :r="picture.r" /></clipPath></defs>
      <image :href="paintedRoom('closeup-photo')" width="960" height="540" />
      <path v-if="found" d="M0 0h960v540H0z" fill="#04070d" opacity=".72" />
      <g :class="{ 'animate-pop glass': found }">
        <circle :cx="glass.x" :cy="glass.y" :r="picture.r" fill="#04070d" />
        <image :href="paintedRoom('closeup-photo')" :x="picture.x" :y="picture.y" :width="picture.w" :height="picture.h" clip-path="url(#glass)" />
        <circle :cx="glass.x" :cy="glass.y" :r="picture.r" fill="none" stroke="#04070d" stroke-width="12" opacity=".6" />
        <circle :cx="glass.x" :cy="glass.y" :r="picture.r" fill="none" :stroke="found ? '#d8364f' : '#d4e6f3'" stroke-width="6" />
      </g>
      <path v-if="!found" :d="`M${glass.x - 9} ${glass.y}h18M${glass.x} ${glass.y - 9}v18`" stroke="#fff" stroke-width="2" opacity=".55" />
    </svg>
    <div class="flex w-full max-w-xl items-center justify-center gap-4">
      <button type="button" class="btn btn-main" :disabled="found" @click="check">This one is different</button>
      <!-- For anyone who cannot move the glass. -->
      <button type="button" class="btn" :disabled="found" @click="finish">Show me</button>
    </div>
  </main>
</template>

<style scoped>
.glass { transform-box: fill-box; transform-origin: center; }
</style>
