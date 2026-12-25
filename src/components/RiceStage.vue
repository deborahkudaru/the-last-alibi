<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { paintedRoom } from '../art/painted'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()

const SCOOP = 58
/** Points on the hidden things. Most of them must be uncovered. */
const BURIED = [[345, 190], [395, 180], [372, 222], [405, 236], [308, 300], [350, 316], [395, 326], [550, 212], [510, 262], [478, 332], [622, 238], [586, 284], [540, 362]] as const
const NEEDED = 10

const holes = ref<{ x: number; y: number }[]>([])
const finished = ref(false)
const message = ref('One sack was opened tonight. Dig through the rice.')
const uncovered = computed(() => BURIED.filter(([x, y]) => holes.value.some((h) => Math.hypot(h.x - x, h.y - y) < SCOOP * 0.85)).length)
const progress = computed(() => (finished.value ? 1 : Math.min(uncovered.value / NEEDED, 1)))
let timer: ReturnType<typeof setTimeout> | undefined

function dig(event: PointerEvent) {
  if (finished.value || (event.type === 'pointermove' && event.buttons === 0)) return
  const box = (event.currentTarget as Element).getBoundingClientRect()
  const x = Math.round(((event.clientX - box.left) / box.width) * 960)
  const y = Math.round(((event.clientY - box.top) / box.height) * 540)
  const last = holes.value.at(-1)
  if (last && Math.hypot(last.x - x, last.y - y) < SCOOP * 0.6) return
  if (((x - 474) / 250) ** 2 + ((y - 268) / 238) ** 2 > 1) return
  const before = uncovered.value
  holes.value.push({ x, y })
  sfx.dig()
  if (uncovered.value >= NEEDED) return finish()
  if (uncovered.value > before) message.value = 'There is something hard in here.'
  else if (before === 0) {
    const near = BURIED.some(([bx, by]) => Math.hypot(bx - x, by - y) < 85)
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
  <main class="flex h-dvh flex-col items-center justify-center gap-4 relative p-4 short:gap-2 short:p-2">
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
        <radialGradient id="scoop"><stop offset=".78" /><stop offset="1" stop-opacity="0" /></radialGradient>
        <mask id="dug"><path d="M0 0h960v540H0z" fill="#fff" /><circle v-for="(hole, i) in holes" :key="i" :cx="hole.x" :cy="hole.y" :r="SCOOP" fill="url(#scoop)" /><ellipse v-if="finished" cx="474" cy="268" rx="262" ry="250" fill="url(#scoop)" /></mask>
      </defs>
      <!-- What is hidden lies underneath, and digging makes holes in the rice on top. -->
      <image :href="paintedRoom('closeup-rice-found')" width="960" height="540" />
      <g class="rim"><image :href="paintedRoom('closeup-rice')" width="960" height="540" mask="url(#dug)" /></g>
    </svg>
    <div class="flex w-full max-w-xl items-center gap-4">
      <div class="h-3 flex-1 border border-edge bg-night"><div class="h-full bg-frost transition-[width]" :style="{ width: `${progress * 100}%` }" /></div>
      <!-- For anyone who cannot dig. -->
      <button type="button" class="btn" :disabled="finished" @click="finish">Tip the sack over</button>
    </div>
  </main>
</template>

<style scoped>
/* The edge of each hole casts a shadow into it. */
.rim { filter: drop-shadow(0 5px 5px #2a1a0acc); }
</style>
