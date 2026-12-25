<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { paintedRoom } from '../art/painted'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()
const canvas = useTemplateRef('canvas')

const WIDTH = 960
const HEIGHT = 540
// The brass plaque, split into cells so we can tell how much of it has been wiped.
const PLAQUE = { x: 268, y: 424, w: 424, h: 80 }
const COLUMNS = 16
const ROWS = 4
const BRUSH = 28

const wiped = ref(new Set<number>())
const progress = computed(() => wiped.value.size / (COLUMNS * ROWS))
const clear = ref(false)

let last: { x: number; y: number } | null = null
let lastSound = 0
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))

onMounted(() => {
  const ctx = canvas.value!.getContext('2d')!
  // Everything but the wall and the books, which stand in front of it.
  ctx.beginPath()
  ctx.moveTo(178, 78); ctx.lineTo(787, 78); ctx.lineTo(787, 182); ctx.lineTo(824, 278); ctx.lineTo(WIDTH, 278)
  ctx.lineTo(WIDTH, HEIGHT); ctx.lineTo(0, HEIGHT); ctx.lineTo(0, 276); ctx.lineTo(136, 276); ctx.lineTo(178, 182)
  ctx.closePath()
  ctx.save()
  ctx.clip()
  const dust = ctx.createLinearGradient(0, 78, 0, HEIGHT)
  dust.addColorStop(0, 'rgba(150,126,98,.5)')
  dust.addColorStop(0.62, 'rgba(190,162,126,.74)')
  dust.addColorStop(0.7, 'rgba(132,108,82,.66)')
  dust.addColorStop(1, 'rgba(104,85,64,.74)')
  ctx.fillStyle = dust
  ctx.fillRect(0, 78, WIDTH, HEIGHT - 78)
  // It never settles evenly.
  for (let i = 0; i < 130; i++) {
    const [x, y, r] = [Math.random() * WIDTH, 78 + Math.random() * (HEIGHT - 78), 40 + Math.random() * 90]
    const patch = ctx.createRadialGradient(x, y, 0, x, y, r)
    const colour = i % 2 ? '214,190,154' : '74,54,38'
    patch.addColorStop(0, `rgba(${colour},.13)`)
    patch.addColorStop(1, `rgba(${colour},0)`)
    ctx.fillStyle = patch
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
  // Thickest on the plaque, or there would be nothing to find out.
  ctx.filter = 'blur(3px)'
  ctx.fillStyle = 'rgba(126,103,77,.96)'
  ctx.fillRect(PLAQUE.x - 2, PLAQUE.y - 2, PLAQUE.w + 4, PLAQUE.h + 4)
  ctx.filter = 'none'
  for (let i = 0; i < 16000; i++) {
    ctx.fillStyle = Math.random() < 0.5 ? 'rgba(70,52,36,.16)' : 'rgba(236,218,188,.2)'
    ctx.fillRect(Math.random() * WIDTH, 78 + Math.random() * (HEIGHT - 78), 0.6 + Math.random() * 2, 0.6 + Math.random() * 1.6)
  }
  ctx.restore()
  // The clean patch where the trophy stood is already bare.
  ctx.globalCompositeOperation = 'destination-out'
  ctx.filter = 'blur(1.5px)'
  ctx.beginPath()
  ctx.moveTo(361, 103); ctx.lineTo(591, 103); ctx.lineTo(705, 211); ctx.lineTo(601, 341); ctx.lineTo(357, 341); ctx.lineTo(255, 211)
  ctx.closePath()
  ctx.fill()
  ctx.filter = 'none'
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
  ctx.shadowColor = '#000'
  ctx.shadowBlur = 8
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
  <main class="flex h-dvh flex-col items-center justify-center gap-4 relative p-4 short:gap-2 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Something heavy stood here</h1>
      <p class="mt-1 short:mt-0 short:text-sm short:leading-tight">Dust settles on everything in harmattan. Wipe the brass plaque clean.</p>
    </div>
    <div class="relative aspect-video w-[min(60rem,100%,calc((100dvh-13rem)*16/9))] overflow-hidden rounded-[3px] border border-edge short:w-[calc((100dvh-6.5rem)*16/9)]">
      <img :src="paintedRoom('closeup-shelf')" alt="A shelf with a clean, six-sided patch in the dust and a brass plaque below it" class="absolute inset-0 size-full" />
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
