<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { paintedRoom } from '../art/painted'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()

/** Along the scrape in the picture, from the round mark to the edge. In a 960 by 540 picture. */
const WAY = 'M431 158C434.5 164.3 435.2 183.7 452 196C468.8 208.3 509.8 215.3 532 232C554.2 248.7 561 282.7 585 296C609 309.3 649.8 299.3 676 312C702.2 324.7 715 359.3 742 372C769 384.7 798.3 374.7 838 388C877.7 401.3 938 432.7 962 444'
const STEPS = 60
/** How far the light may be from the scrape and still follow it. */
const REACH = 58
/** The other mark, at the door on the left. */
const OTHER = { x: 125, y: 205, reach: 120 }

const way = useTemplateRef('way')
const light = ref({ x: 418, y: 128 })
const followed = ref(0)
const finished = ref(false)
const excuse = ref(false)
const progress = computed(() => followed.value / STEPS)
/** Where to go on from. */
const tip = ref({ x: 431, y: 158 })
let points: { x: number; y: number }[] = []
let timer: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  const length = way.value!.getTotalLength()
  points = Array.from({ length: STEPS + 1 }, (_, i) => way.value!.getPointAtLength((length * i) / STEPS)).map(({ x, y }) => ({ x, y }))
})

function look(event: PointerEvent) {
  if (finished.value) return
  const box = (event.currentTarget as Element).getBoundingClientRect()
  const from = light.value
  const to = { x: ((event.clientX - box.left) / box.width) * 960, y: ((event.clientY - box.top) / box.height) * 540 }
  // A quick finger skips over places, so look at everything on the way as well.
  const between = event.type === 'pointerdown' ? 1 : Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 20) || 1
  for (let i = 1; i <= between; i++) follow(from.x + ((to.x - from.x) * i) / between, from.y + ((to.y - from.y) * i) / between)
  light.value = to
  if (!excuse.value && Math.hypot(to.x - OTHER.x, to.y - OTHER.y) < OTHER.reach) explain()
  if (progress.value === 1) finish()
}

function follow(x: number, y: number) {
  const before = followed.value
  while (followed.value < STEPS && Math.hypot(points[followed.value]!.x - x, points[followed.value]!.y - y) < REACH) followed.value++
  if (followed.value === before) return
  tip.value = points[followed.value]!
  if (Math.floor(before / 6) !== Math.floor(followed.value / 6)) sfx.wipe()
}

function explain() {
  excuse.value = true
  sfx.hint()
}

/** The whole floor lights up, and with it the mark that nobody asked about. */
function finish() {
  if (finished.value) return
  finished.value = true
  followed.value = STEPS
  sfx.found(5)
  timer = setTimeout(() => {
    if (!excuse.value) explain()
    timer = setTimeout(() => emit('done'), 3600)
  }, 900)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <main class="flex h-dvh flex-col items-center justify-center gap-4 relative p-4 short:gap-2 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Something heavy went this way</h1>
      <p class="mt-1 short:mt-0 short:text-sm short:leading-tight">Start at the round mark, and follow the scratches with your torch.</p>
    </div>
    <div class="relative w-[min(60rem,100%,calc((100dvh-13rem)*16/9))] short:w-[calc((100dvh-6.5rem)*16/9)]">
      <svg
        viewBox="0 0 960 540"
        class="block w-full cursor-crosshair touch-none rounded-[3px] border border-edge"
        role="img"
        :aria-label="`Kitchen floor in the dark, with a round mark and a trail of scratches. ${Math.round(progress * 100)} percent followed.`"
        @pointermove="look"
        @pointerdown="look"
      >
        <defs>
          <radialGradient id="dark"><stop stop-color="#04060a" stop-opacity="0" /><stop offset=".06" stop-color="#04060a" stop-opacity=".08" /><stop offset=".17" stop-color="#04060a" stop-opacity=".8" /><stop offset="1" stop-color="#04060a" stop-opacity=".88" /></radialGradient>
          <radialGradient id="torch"><stop stop-color="#ffe9c4" stop-opacity=".24" /><stop offset=".5" stop-color="#ffd9a0" stop-opacity=".09" /><stop offset="1" stop-color="#ffd9a0" stop-opacity="0" /></radialGradient>
        </defs>
        <image :href="paintedRoom('closeup-kitchen-floor')" width="960" height="540" />
        <g class="transition-opacity duration-700" :class="{ 'opacity-0': finished }"><circle :cx="light.x" :cy="light.y" r="1150" fill="url(#dark)" /><circle :cx="light.x" :cy="light.y" r="180" fill="url(#torch)" /></g>
        <path ref="way" :d="WAY" class="trail" pathLength="1" :stroke-dasharray="`${progress} 2`" :opacity="followed ? 0.8 : 0" />
        <circle v-if="!finished" :cx="tip.x" :cy="tip.y" r="11" class="tip" />
        <text v-else x="936" y="352" text-anchor="end" class="place">To the garage</text>
      </svg>
      <!-- Never over the scratches: below everything on a narrow screen. -->
      <p class="pointer-events-none absolute bottom-3 left-0 max-w-[74%] max-sm:top-full max-sm:bottom-auto max-sm:mt-20 max-sm:max-w-none short:bottom-1.5" aria-live="polite">
        <span v-if="excuse" class="mx-3 inline-block max-w-xl animate-pop border-l-4 border-frost bg-night/90 px-5 py-2.5 text-left font-title text-xl leading-snug max-sm:px-3 max-sm:py-1.5 max-sm:text-base short:px-4 short:py-1.5 short:text-base"><b class="block text-base text-frost short:text-sm">Kiki</b>The thin mark by the pantry is old damage, detective. You can leave it.</span>
      </p>
    </div>
    <div class="flex w-full max-w-xl items-center gap-4">
      <div class="h-3 flex-1 border border-edge bg-night"><div class="h-full bg-frost transition-[width]" :style="{ width: `${progress * 100}%` }" /></div>
      <!-- For anyone who cannot use a pointer. -->
      <button type="button" class="btn" :disabled="finished" @click="finish">Turn on the light</button>
    </div>
  </main>
</template>

<style scoped>
.trail { fill: none; stroke: #8fd0ff; stroke-width: 5; stroke-linecap: round; filter: drop-shadow(0 0 7px #58b4ff); }
.tip { fill: #58b4ff33; stroke: #bfe2ff; stroke-width: 2.5; transform-box: fill-box; transform-origin: center; animation: beat 1.5s ease-in-out infinite; }
.place { fill: #d6ecff; font: 700 26px Alegreya, Georgia, serif; paint-order: stroke; stroke: #050a12; stroke-width: 6px; }
@keyframes beat { 50% { transform: scale(1.35); opacity: 0.55; } }
@media (prefers-reduced-motion: reduce) { .tip { animation: none; } }
</style>
