<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()
const canvas = useTemplateRef('canvas')

const WIDTH = 960
const HEIGHT = 540
// The brass plaque, split into cells so we can tell how much of it has been wiped.
const PLAQUE = { x: 250, y: 352, w: 460, h: 116 }
const COLUMNS = 16
const ROWS = 4
const BRUSH = 40

const wiped = ref(new Set<number>())
const progress = computed(() => wiped.value.size / (COLUMNS * ROWS))
const clear = ref(false)

let last: { x: number; y: number } | null = null
let lastSound = 0
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))

onMounted(() => {
  const ctx = canvas.value!.getContext('2d')!
  const dust = ctx.createLinearGradient(0, 0, 0, HEIGHT)
  dust.addColorStop(0, '#557098')
  dust.addColorStop(0.6, '#6f94c7')
  dust.addColorStop(1, '#5c7aa5')
  ctx.fillStyle = dust
  ctx.fillRect(0, 150, WIDTH, HEIGHT - 150)
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = Math.random() < 0.5 ? 'rgba(20,34,54,.18)' : 'rgba(225,240,255,.17)'
    ctx.fillRect(Math.random() * WIDTH, 150 + Math.random() * (HEIGHT - 150), 1 + Math.random() * 3, 1 + Math.random() * 2)
  }
  // The clean patch where the trophy stood is already bare.
  ctx.globalCompositeOperation = 'destination-out'
  ctx.fillStyle = '#000005'
  ctx.beginPath()
  ctx.moveTo(390, 190); ctx.lineTo(570, 190); ctx.lineTo(620, 245); ctx.lineTo(570, 300); ctx.lineTo(390, 300); ctx.lineTo(340, 245)
  ctx.closePath()
  ctx.fill()
})

function finish() {
  if (clear.value) return
  clear.value = true
  sfx.hint()
  timer = setTimeout(() => emit('done'), 1500)
}

function wipe(event: PointerEvent) {
  if (clear.value || (event.pointerType === 'mouse' && event.buttons === 0)) {
    last = null
    return
  }
  const element = canvas.value!
  const box = element.getBoundingClientRect()
  const x = ((event.clientX - box.left) / box.width) * WIDTH
  const y = ((event.clientY - box.top) / box.height) * HEIGHT
  const from = last ?? { x, y }
  last = { x, y }

  const ctx = element.getContext('2d')!
  ctx.lineWidth = BRUSH * 2
  ctx.lineCap = 'round'
  ctx.strokeStyle = 'rgba(0,0,0,.85)'
  ctx.beginPath()
  ctx.moveTo(from.x, from.y)
  ctx.lineTo(x + 0.01, y)
  ctx.stroke()

  if (performance.now() - lastSound > 90) {
    lastSound = performance.now()
    sfx.wipe()
  }

  // Check along the whole stroke, because a fast swipe skips many pixels between events.
  const steps = Math.ceil(Math.hypot(x - from.x, y - from.y) / 15) + 1
  const next = new Set(wiped.value)
  for (let cell = 0; cell < COLUMNS * ROWS; cell++) {
    const cx = PLAQUE.x + ((cell % COLUMNS) + 0.5) * (PLAQUE.w / COLUMNS)
    const cy = PLAQUE.y + (Math.floor(cell / COLUMNS) + 0.5) * (PLAQUE.h / ROWS)
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      if (Math.hypot(from.x + (x - from.x) * t - cx, from.y + (y - from.y) * t - cy) < BRUSH) {
        next.add(cell)
        break
      }
    }
  }
  wiped.value = next
  if (progress.value >= 0.88) finish()
}
</script>

<template>
  <main class="flex h-dvh flex-col items-center justify-center gap-4 bg-[radial-gradient(#1f283a,#070a12)] p-4 short:gap-2 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Something heavy stood here</h1>
      <p class="mt-1 short:mt-0 short:text-sm short:leading-tight">Dust settles on everything in harmattan. Wipe the brass plaque clean.</p>
    </div>
    <div class="relative aspect-video w-[min(60rem,100%,calc((100dvh-13rem)*16/9))] overflow-hidden rounded-[3px] border border-edge short:w-[calc((100dvh-6.5rem)*16/9)]">
      <svg viewBox="0 0 960 540" class="absolute inset-0 size-full" role="img" aria-label="A shelf with a clean, six-sided patch in the dust and a brass plaque below it">
        <defs><linearGradient id="brass" x2="1" y2="1"><stop stop-color="#92c5ff" /><stop offset=".5" stop-color="#688ab5" /><stop offset="1" stop-color="#8bbbf7" /></linearGradient></defs>
        <path d="M0 0h960v540H0z" fill="#131724" />
        <g><path v-for="(c, i) in ['#394360', '#314a67', '#617fa9', '#2f4567', '#334262']" :key="c" :d="`M${20 + i * 50} ${i % 2 ? 0 : 18}h44v150h-44z`" :fill="c" /><path v-for="(c, i) in ['#4d6387', '#314661', '#394360', '#617fa9', '#2f4567']" :key="c" :d="`M${700 + i * 50} ${i % 2 ? 12 : 0}h44v160h-44z`" :fill="c" /></g>
        <path d="M0 150h960v170H0z" fill="#3a4a66" /><path d="M0 320h960v220H0z" fill="#273247" /><path d="M0 318h960" stroke="#4e6488" stroke-width="6" />
        <path d="M390 190h180l50 55-50 55H390l-50-55z" fill="#445777" stroke="#2d3950" stroke-width="3" />
        <path d="M250 352h460v116H250z" fill="url(#brass)" stroke="#35455d" stroke-width="5" /><circle v-for="p in [[266, 368], [694, 368], [266, 452], [694, 452]]" :key="`${p}`" :cx="p[0]" :cy="p[1]" r="6" fill="#35455d" />
        <text x="480" y="402" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="36" fill="#202939">PIT No. 7</text>
        <text x="480" y="444" text-anchor="middle" font-family="Georgia, serif" font-size="27" fill="#202939">FIRST ORE. TO V. PAM</text>
      </svg>
      <canvas
        ref="canvas"
        :width="WIDTH"
        :height="HEIGHT"
        class="absolute inset-0 size-full cursor-grab touch-none transition-opacity duration-1000 active:cursor-grabbing"
        :class="{ 'opacity-0': clear }"
        @pointerdown="last = null; wipe($event)"
        @pointermove="wipe"
        @pointerup="last = null"
        @pointerleave="last = null"
      />
    </div>
    <div class="flex w-full max-w-xl items-center gap-4">
      <div class="h-3 flex-1 border border-edge bg-night"><div class="h-full bg-frost transition-[width]" :style="{ width: `${Math.min(100, (progress / 0.88) * 100)}%` }" /></div>
      <!-- For anyone who cannot drag. -->
      <button type="button" class="btn" :disabled="clear" @click="finish">Use your sleeve</button>
    </div>
  </main>
</template>
