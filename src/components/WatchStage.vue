<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import { paintedRoom } from '../art/painted'
import { loadImage } from '../art/warmUp'
import { HEIGHT, useWipe, WIDTH } from './useWipe'

const emit = defineEmits<{ done: [] }>()
const canvas = useTemplateRef('canvas')

/** Sharper than the size it is drawn at, for big screens. */
const DETAIL = 1.5
/** From the face of the watch to the broken end of its strap, which has to be seen. */
const BREAK = { x: 408, y: 156, w: 268, h: 186 }

const { progress, clear, finish, wipe, lift } = useWipe(canvas, { area: BREAK, brush: 38, onClear: () => emit('done') })
watch(clear, sweep)

onMounted(async () => {
  const ctx = canvas.value!.getContext('2d')!
  ctx.scale(DETAIL, DETAIL)
  try {
    // The same picture twice, once with soot on it, so what is wiped away fits exactly.
    ctx.drawImage(await loadImage(paintedRoom('closeup-watch-soot')!), 0, 0, WIDTH, HEIGHT)
  } catch {
    ctx.fillStyle = '#1b1c1e'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  }
})

let frame = 0
onBeforeUnmount(() => cancelAnimationFrame(frame))

/** The last of the soot goes, from the middle outwards. */
function sweep() {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx) return
  ctx.globalCompositeOperation = 'destination-out'
  ctx.shadowBlur = 0
  const start = performance.now()
  const step = (now: number) => {
    const size = Math.min(1, Math.max(0, now - start) / 500)
    const hole = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 0, WIDTH / 2, HEIGHT / 2, 760 * size + 1)
    hole.addColorStop(0, '#000')
    hole.addColorStop(0.8, '#000')
    hole.addColorStop(1, '#0000')
    ctx.fillStyle = hole
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    if (size < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}
</script>

<template>
  <main class="flex h-dvh flex-col items-center justify-center gap-4 relative p-4 short:gap-2 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Found beside the car</h1>
      <p class="mt-1 short:mt-0 short:text-sm short:leading-tight">It is covered in soot. Wipe it clean.</p>
    </div>
    <div class="relative aspect-video w-[min(60rem,100%,calc((100dvh-13rem)*16/9))] overflow-hidden rounded-[3px] border border-edge short:w-[calc((100dvh-6.5rem)*16/9)]">
      <img :src="paintedRoom('closeup-watch')" alt="A silver watch with a broken strap, under the soot" class="absolute inset-0 size-full" />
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
      <button type="button" class="btn" :disabled="clear" @click="finish">Wipe it all</button>
    </div>
  </main>
</template>
