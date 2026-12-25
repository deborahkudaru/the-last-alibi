<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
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
  <main class="flex h-dvh flex-col items-center justify-center gap-4 bg-[radial-gradient(#16283c,#080c12)] p-4 short:gap-2 short:p-2">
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
        <radialGradient id="torch"><stop stop-color="#e6f4ff" stop-opacity=".62" /><stop offset=".45" stop-color="#9ccbf0" stop-opacity=".26" /><stop offset="1" stop-color="#9ccbf0" stop-opacity="0" /></radialGradient>
        <g id="print"><ellipse cy="-17" rx="14" ry="25" /><path d="M-10 14h20v13q-10 9-20 0z" /></g>
      </defs>
      <path d="M0 0h960v540H0z" fill="#121e2b" />
      <path d="M0 108h960M0 216h960M0 324h960M0 432h960M120 0v540M240 0v540M360 0v540M480 0v540M600 0v540M720 0v540M840 0v540" stroke="#1e3144" stroke-width="4" />
      <path d="M850 0h110v128z" fill="#3f6788" /><path d="M0 440h210v100H0z" fill="#20364c" /><path d="M0 440h210" stroke="#4d6f8c" stroke-width="6" />
      <g fill="#8fb2cf" opacity=".16"><circle v-for="n in 60" :key="n" :cx="(n * 157) % 960" :cy="(n * 89) % 540" :r="1 + (n % 3)" /></g>
      <circle :cx="light.x" :cy="light.y" r="190" fill="url(#torch)" class="transition-opacity duration-700" :class="{ 'opacity-0': finished }" />
      <use
        v-for="(print, i) in PRINTS"
        :key="i"
        href="#print"
        fill="#dcebf8"
        :transform="`translate(${print.x} ${print.y}) rotate(${print.angle})`"
        class="transition-opacity duration-300"
        :opacity="found.has(i) ? 0.95 : 0"
      />
    </svg>
    <div class="flex w-full max-w-xl items-center gap-4">
      <div class="h-3 flex-1 border border-edge bg-night"><div class="h-full bg-frost transition-[width]" :style="{ width: `${progress * 100}%` }" /></div>
      <!-- For anyone who cannot use a pointer. -->
      <button type="button" class="btn" :disabled="finished" @click="finish">Turn on the light</button>
    </div>
  </main>
</template>
