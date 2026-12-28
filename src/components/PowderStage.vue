<script setup lang="ts">
import { onMounted, useTemplateRef, watch } from 'vue'
import { objectUrl, paintedRoom } from '../art/painted'
import { loadImage } from '../art/warmUp'
import { HEIGHT, useWipe, WIDTH } from './useWipe'

const emit = defineEmits<{ done: [] }>()
const canvas = useTemplateRef('canvas')

/** Sharper than the size it is drawn at, for big screens. */
const DETAIL = 1.5
/** Where the bracelet lies, and the plate on it that has to be read. */
const BRACELET = { x: 232, y: 28, size: 470 }
const PLATE = { x: 336, y: 296, w: 262, h: 116 }

const { progress, clear, finish, wipe, lift } = useWipe(canvas, { area: PLATE, brush: 34, onClear: () => emit('done') })
watch(clear, sweep)

onMounted(async () => {
  const ctx = canvas.value!.getContext('2d')!
  ctx.scale(DETAIL, DETAIL)
  try {
    ctx.drawImage(await loadImage(paintedRoom('closeup-powder')!), 0, 0, WIDTH, HEIGHT)
  } catch {
    ctx.fillStyle = '#eba79c'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  }
  // Only the powder comes off. The box and the brush stay where they are.
  ctx.beginPath()
  ctx.moveTo(205, 18); ctx.lineTo(838, 18); ctx.lineTo(838, 262); ctx.lineTo(880, 290); ctx.lineTo(880, 528)
  ctx.lineTo(24, 528); ctx.lineTo(24, 205); ctx.lineTo(110, 205); ctx.lineTo(190, 128)
  ctx.closePath()
  ctx.clip()
})

/** One last sweep takes the powder off the whole bracelet. */
function sweep() {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx) return
  ctx.globalCompositeOperation = 'destination-out'
  ctx.shadowBlur = 0
  const [x, y] = [BRACELET.x + BRACELET.size / 2, BRACELET.y + BRACELET.size / 2]
  const start = performance.now()
  const step = (now: number) => {
    const size = Math.min(1, Math.max(0, now - start) / 450)
    const hole = ctx.createRadialGradient(0, 0, 0, 0, 0, 340 * size + 1)
    hole.addColorStop(0, '#000')
    hole.addColorStop(0.72, '#000')
    hole.addColorStop(1, '#0000')
    ctx.fillStyle = hole
    // Wider than it is high, like the bracelet.
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(1, 0.64)
    ctx.fillRect(-WIDTH, -HEIGHT, WIDTH * 2, HEIGHT * 2)
    ctx.restore()
    if (size < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
</script>

<template>
  <main class="flex h-dvh flex-col items-center justify-center gap-4 relative p-4 short:gap-2 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Something is under the powder</h1>
      <p class="mt-1 short:mt-0 short:text-sm short:leading-tight">Her face powder has spilled all over the table. Brush it away.</p>
    </div>
    <div class="relative aspect-video w-[min(60rem,100%,calc((100dvh-13rem)*16/9))] overflow-hidden rounded-[3px] border border-edge short:w-[calc((100dvh-6.5rem)*16/9)]">
      <img :src="paintedRoom('closeup-table')" alt="" class="absolute inset-0 size-full" />
      <img
        :src="objectUrl('bracelet')"
        alt="A silver bracelet under the powder"
        class="absolute drop-shadow-[0_6px_7px_#000b]"
        :style="{ left: `${(BRACELET.x / WIDTH) * 100}%`, top: `${(BRACELET.y / HEIGHT) * 100}%`, width: `${(BRACELET.size / WIDTH) * 100}%` }"
      />
      <canvas
        ref="canvas"
        :width="WIDTH * DETAIL"
        :height="HEIGHT * DETAIL"
        class="absolute inset-0 size-full cursor-grab touch-none active:cursor-grabbing"
        @pointerdown="lift(); wipe($event)"
        @pointermove="wipe"
        @pointerup="lift"
        @pointerleave="lift"
      />
    </div>
    <div class="flex w-full max-w-xl items-center gap-4">
      <div class="h-3 flex-1 border border-edge bg-night"><div class="h-full bg-frost transition-[width]" :style="{ width: `${progress * 100}%` }" /></div>
      <!-- For anyone who cannot drag. -->
      <button type="button" class="btn" :disabled="clear" @click="finish">Blow it away</button>
    </div>
  </main>
</template>
