<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()

const SCOOP = 58
/** Points on the hidden things. Most of them must be uncovered. */
const BURIED = [[560, 235], [610, 270], [585, 310], [540, 285], [345, 330], [400, 345], [440, 320], [370, 365]] as const
const NEEDED = 7

const holes = ref<{ x: number; y: number }[]>([])
const finished = ref(false)
const message = ref('One sack was opened tonight. Dig through the rice.')
const uncovered = computed(() => BURIED.filter(([x, y]) => holes.value.some((h) => Math.hypot(h.x - x, h.y - y) < SCOOP * 0.85)).length)
const progress = computed(() => (finished.value ? 1 : Math.min(uncovered.value / NEEDED, 1)))
let timer: ReturnType<typeof setTimeout> | undefined

// Loose grains. Fixed numbers, so they never jump around while digging.
const grains = Array.from({ length: 420 }, (_, i) => ({ x: 170 + ((i * 131) % 620), y: 130 + ((i * 89) % 330), turn: (i * 47) % 180 }))

function dig(event: PointerEvent) {
  if (finished.value || (event.type === 'pointermove' && event.buttons === 0)) return
  const box = (event.currentTarget as Element).getBoundingClientRect()
  const x = Math.round(((event.clientX - box.left) / box.width) * 960)
  const y = Math.round(((event.clientY - box.top) / box.height) * 540)
  const last = holes.value.at(-1)
  if (last && Math.hypot(last.x - x, last.y - y) < SCOOP * 0.6) return
  if (((x - 480) / 330) ** 2 + ((y - 295) / 185) ** 2 > 1) return
  const before = uncovered.value
  holes.value.push({ x, y })
  sfx.dig()
  if (uncovered.value >= NEEDED) return finish()
  if (uncovered.value > before) message.value = 'There is something hard in here.'
  else if (before === 0) {
    const near = BURIED.some(([bx, by]) => Math.hypot(bx - x, by - y) < 130)
    message.value = near ? 'Rice. But your fingers touched something.' : 'Only rice.'
  }
}

function finish() {
  if (finished.value) return
  finished.value = true
  message.value = 'A trophy, and a pair of shoes.'
  sfx.sting()
  timer = setTimeout(() => emit('done'), 2000)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <main class="flex h-dvh flex-col items-center justify-center gap-4 bg-[radial-gradient(#1b2c3b,#080c12)] p-4 short:gap-2 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Back in the kitchen</h1>
      <p class="mt-1 short:mt-0 short:text-sm short:leading-tight" aria-live="polite">{{ message }}</p>
    </div>
    <svg
      viewBox="0 0 960 540"
      class="w-[min(60rem,100%,calc((100dvh-13rem)*16/9))] cursor-grab touch-none rounded-[3px] border border-edge select-none active:cursor-grabbing short:w-[calc((100dvh-6.5rem)*16/9)]"
      role="img"
      aria-label="An open sack of rice, seen from above."
      @pointerdown="dig"
      @pointermove="dig"
    >
      <defs>
        <radialGradient id="rice"><stop stop-color="#eef4f8" /><stop offset=".7" stop-color="#cfdbe4" /><stop offset="1" stop-color="#8ea2b1" /></radialGradient>
        <clipPath id="sack-mouth"><ellipse cx="480" cy="295" rx="330" ry="185" /></clipPath>
        <mask id="dug"><path d="M0 0h960v540H0z" fill="#fff" /><circle v-for="(hole, i) in holes" :key="i" :cx="hole.x" :cy="hole.y" :r="SCOOP" fill="#000" /><ellipse v-if="finished" cx="475" cy="310" rx="262" ry="140" fill="#000" /></mask>
      </defs>
      <path d="M0 0h960v540H0z" fill="#1c2a35" /><path d="M0 120h960M0 260h960M0 400h960" stroke="#141f28" stroke-width="5" />
      <ellipse cx="488" cy="310" rx="410" ry="238" fill="#0a1117" opacity=".6" />
      <ellipse cx="480" cy="292" rx="402" ry="232" fill="#8c9aa3" /><ellipse cx="480" cy="292" rx="384" ry="218" fill="none" stroke="#5d6b75" stroke-width="5" stroke-dasharray="16 12" /><ellipse cx="480" cy="295" rx="346" ry="198" fill="#4a5862" />
      <g clip-path="url(#sack-mouth)">
        <path d="M140 100h680v400H140z" fill="#9fb1be" />
        <g stroke="#7b8f9e" stroke-width="4" stroke-linecap="round"><path v-for="(g, i) in grains.slice(0, 160)" :key="i" :d="`M${g.x + 7} ${g.y}l7 3`" /></g>
        <!-- The shoes -->
        <g transform="translate(390 345) rotate(-12)"><path d="M-78-6q4-26 34-24 26 14 60 12 40 0 42 20 0 12-14 12H-70q-12-4-8-20z" fill="#1c232a" /><path d="M-60-24q14-4 24 2" stroke="#5d6b75" stroke-width="5" fill="none" /><path d="M-70 14H46" stroke="#b9cbd8" stroke-width="6" /><path d="M-30-14l60 12" stroke="#b9cbd8" stroke-width="9" opacity=".45" /></g>
        <g transform="translate(420 392) rotate(6)"><path d="M-78-6q4-26 34-24 26 14 60 12 40 0 42 20 0 12-14 12H-70q-12-4-8-20z" fill="#242c34" /><path d="M-70 14H46" stroke="#b9cbd8" stroke-width="6" /><path d="M-40-10l66 10" stroke="#b9cbd8" stroke-width="9" opacity=".45" /></g>
        <!-- The trophy: a lump of ore on a heavy base -->
        <g transform="translate(575 272) rotate(18)"><path d="M-50 34H50v34H-50z" fill="#2a333b" /><path d="M-34 44h68v13h-68z" fill="#c9b25a" /><path d="M-40 34l-14-34 22-46 40-14 38 24 8 40-18 30z" fill="#6f8494" /><path d="M-32-46l12 40-34 6M-20-6l40-54M-20-6l32 40M54 4L-20-6" stroke="#b6c8d5" stroke-width="4" fill="none" /><path d="M22 34h28v26q-16 8-24-6z" fill="#a5304a" /></g>
        <g mask="url(#dug)">
          <path d="M140 100h680v400H140z" fill="url(#rice)" />
          <g stroke="#fff" stroke-width="5" stroke-linecap="round"><path v-for="(g, i) in grains" :key="i" :d="`M${g.x} ${g.y}l9 4`" :transform="`rotate(${g.turn} ${g.x} ${g.y})`" :stroke="i % 3 ? '#fff' : '#a9bac7'" /></g>
        </g>
        <circle v-for="(hole, i) in finished ? [] : holes" :key="i" :cx="hole.x" :cy="hole.y" :r="SCOOP" fill="none" stroke="#7b8f9e" stroke-width="3" opacity=".35" />
      </g>
    </svg>
    <div class="flex w-full max-w-xl items-center gap-4">
      <div class="h-3 flex-1 border border-edge bg-night"><div class="h-full bg-frost transition-[width]" :style="{ width: `${progress * 100}%` }" /></div>
      <!-- For anyone who cannot dig. -->
      <button type="button" class="btn" :disabled="finished" @click="finish">Tip the sack over</button>
    </div>
  </main>
</template>
