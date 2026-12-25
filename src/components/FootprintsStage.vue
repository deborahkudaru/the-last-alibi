<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { paintedRoom } from '../art/painted'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()

// From the back door, across the floor, to the cupboard. In a 960 by 540 picture.
const PRINTS = [
  { x: 815, y: 120, angle: 230 }, { x: 742, y: 196, angle: 224 }, { x: 690, y: 170, angle: 236 },
  { x: 604, y: 262, angle: 238 }, { x: 540, y: 236, angle: 250 }, { x: 452, y: 330, angle: 246 },
  { x: 372, y: 312, angle: 256 }, { x: 280, y: 404, angle: 250 },
]
const REACH = 62

const light = ref({ x: 140, y: 110 })
const found = ref(new Set<number>())
const finished = ref(false)
const progress = computed(() => found.value.size / PRINTS.length)
let timer: ReturnType<typeof setTimeout> | undefined

function look(event: PointerEvent) {
  if (finished.value) return
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const x = ((event.clientX - box.left) / box.width) * 960
  const y = ((event.clientY - box.top) / box.height) * 540
  light.value = { x, y }
  PRINTS.forEach((print, i) => {
    if (found.value.has(i) || Math.hypot(print.x - x, print.y - y) > REACH) return
    found.value = new Set(found.value).add(i)
    sfx.found(Math.min(found.value.size, 5))
  })
  if (progress.value === 1) finish()
}

function finish() {
  if (finished.value) return
  finished.value = true
  found.value = new Set(PRINTS.keys())
  sfx.hint()
  timer = setTimeout(() => emit('done'), 1700)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <main class="flex h-dvh flex-col items-center justify-center gap-4 relative p-4 short:gap-2 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Somebody walked in here</h1>
      <p class="mt-1 short:mt-0 short:text-sm short:leading-tight">Sweep your torch low across the floor to find the footprints.</p>
    </div>
    <svg
      viewBox="0 0 960 540"
      class="w-[min(60rem,100%,calc((100dvh-13rem)*16/9))] cursor-crosshair touch-none rounded-[3px] border border-edge short:w-[calc((100dvh-6.5rem)*16/9)]"
      role="img"
      :aria-label="`Kitchen floor in the dark. ${found.size} of ${PRINTS.length} footprints found.`"
      @pointermove="look"
      @pointerdown="look"
    >
      <defs>
        <radialGradient id="dark"><stop stop-color="#04060a" stop-opacity="0" /><stop offset=".07" stop-color="#04060a" stop-opacity=".12" /><stop offset=".19" stop-color="#04060a" stop-opacity=".78" /><stop offset="1" stop-color="#04060a" stop-opacity=".86" /></radialGradient>
        <radialGradient id="torch"><stop stop-color="#ffe9c4" stop-opacity=".2" /><stop offset=".5" stop-color="#ffd9a0" stop-opacity=".08" /><stop offset="1" stop-color="#ffd9a0" stop-opacity="0" /></radialGradient>
        <!-- Breaks up the edges and the middle, so it looks like dust and not like paint. -->
        <filter id="dusty" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="4" seed="4" result="grain" /><feDisplacementMap in="SourceGraphic" in2="grain" scale="5" result="rough" /><feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.5 0 0 0 -.02" result="holes" /><feComposite in="rough" in2="holes" operator="in" /><feGaussianBlur stdDeviation=".8" /></filter>
        <g id="print" filter="url(#dusty)"><path d="M-1-46C10-46 17-34 16-20 15-8 11-2 10 6L-10 6C-12-3-17-12-16-24-15-37-9-46-1-46z" /><path d="M-10 14H10C12 24 11 36 0 37-11 36-12 24-10 14z" /></g>
      </defs>
      <image :href="paintedRoom('closeup-floor')" width="960" height="540" />
      <g class="transition-opacity duration-700" :class="{ 'opacity-0': finished }"><circle :cx="light.x" :cy="light.y" r="1150" fill="url(#dark)" /><circle :cx="light.x" :cy="light.y" r="190" fill="url(#torch)" /></g>
      <use
        v-for="(print, i) in PRINTS"
        :key="i"
        href="#print"
        fill="#c9b592"
        :transform="`translate(${print.x} ${print.y}) rotate(${print.angle})`"
        class="transition-opacity duration-300"
        :opacity="found.has(i) ? 0.9 : 0"
      />
    </svg>
    <div class="flex w-full max-w-xl items-center gap-4">
      <div class="h-3 flex-1 border border-edge bg-night"><div class="h-full bg-frost transition-[width]" :style="{ width: `${progress * 100}%` }" /></div>
      <!-- For anyone who cannot use a pointer. -->
      <button type="button" class="btn" :disabled="finished" @click="finish">Turn on the light</button>
    </div>
  </main>
</template>
