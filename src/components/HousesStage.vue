<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { paintedRoom } from '../art/painted'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()

const NEEDED = 3
/** Things that no other house would have in just the same way. */
const SAME = [
  { x: 394, y: 572, r: 62, text: 'The same ginger cat, sitting in the same place.' },
  { x: 637, y: 540, r: 88, text: 'The same green door, with the same brass letterbox.' },
  { x: 650, y: 740, r: 66, text: 'Three steps. She told you about those.' },
  { x: 762, y: 660, r: 66, text: 'Even the plant pot is the same.' },
  { x: 292, y: 540, r: 48, text: 'The same lamp, in the same window.' },
  { x: 300, y: 676, r: 48, text: 'The same purple flowers. Ten years of pictures, and always the same summer.' },
]
const found = ref<number[]>([])
const finished = ref(false)
const message = ref('One picture was sent to Mama Lace. The other is an advert. Tap three things that are the same in both.')
const marks = computed(() => found.value.map((i) => SAME[i]!))
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))

function tap(event: PointerEvent) {
  if (finished.value) return
  const box = (event.currentTarget as Element).getBoundingClientRect()
  const x = ((event.clientX - box.left) / box.width) * 900
  const y = ((event.clientY - box.top) / box.height) * 900
  // On a small screen the picture is small and the finger is not.
  const finger = (14 / box.width) * 900
  const near = SAME.map((one, i) => ({ i, far: Math.hypot(one.x - x, one.y - y) - one.r })).sort((a, b) => a.far - b.far)[0]!
  if (near.far > finger) {
    sfx.miss()
    message.value = 'Many houses have that. Look for something only this one would have.'
    return
  }
  if (found.value.includes(near.i)) return
  found.value.push(near.i)
  sfx.found(found.value.length)
  message.value = SAME[near.i]!.text
  if (found.value.length === NEEDED) timer = setTimeout(finish, 1300)
}

function finish() {
  if (finished.value) return
  clearTimeout(timer)
  finished.value = true
  // The cat is what everybody remembers.
  if (!found.value.includes(0)) found.value.push(0)
  message.value = 'It is not only the same house. It is the same photograph. And it was never hers to buy.'
  sfx.sting()
  timer = setTimeout(() => emit('done'), 3800)
}
</script>

<template>
  <main class="flex h-dvh flex-col items-center justify-center gap-4 relative p-4 short:gap-2 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Two pictures</h1>
      <p class="mt-1 max-w-[62ch] text-balance max-sm:min-h-[3em] short:mt-0 short:text-sm short:leading-tight" aria-live="polite">{{ message }}</p>
    </div>
    <div class="mt-2 flex items-center justify-center gap-6 short:mt-0 max-sm:flex-col max-sm:gap-3 short:gap-4">
      <svg
        v-for="advert in [false, true]"
        :key="String(advert)"
        viewBox="0 0 900 900"
        class="house shrink-0 cursor-pointer touch-none select-none"
        :class="advert ? 'rotate-1 outline-[#efeae0] short:rotate-0' : '-rotate-1 outline-[#a9adb0] short:rotate-0'"
        role="img"
        :aria-label="advert ? 'An advert. The same house, for sale.' : 'The picture that Mama Lace kept in a frame.'"
        @pointerdown="tap"
      >
        <image :href="paintedRoom('london-house')" width="900" height="900" />
        <template v-if="advert">
          <path d="M0 0h900v112H0zM0 806h900v94H0z" fill="#f4f0e7" />
          <text x="450" y="84" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="80" fill="#b3202c">FOR SALE</text>
          <text x="450" y="870" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="46" fill="#1d2230">Same owners for thirty years</text>
          <path v-if="finished" d="M112 886h676" stroke="#d8364f" stroke-width="9" />
        </template>
        <text v-else x="450" y="868" text-anchor="middle" font-family="Segoe Print, Bradley Hand, cursive" font-weight="700" font-size="62" fill="#fff" stroke="#1b1512" stroke-width="10" paint-order="stroke">My retirement</text>
        <circle v-for="mark in marks" :key="mark.text" :cx="mark.x" :cy="mark.y" :r="mark.r" fill="none" stroke="#d8364f" stroke-width="13" class="animate-pop mark" />
      </svg>
    </div>
    <div class="flex w-full max-w-xl items-center justify-center gap-4">
      <p class="tabular-nums">{{ Math.min(found.length, NEEDED) }} of {{ NEEDED }}</p>
      <!-- For anyone who cannot tap the pictures. -->
      <button type="button" class="btn" :disabled="finished" @click="finish">Show me</button>
    </div>
  </main>
</template>

<style scoped>
.house {
  width: min(27rem, 46vw, calc(100dvh - 15rem));
  outline-width: 10px;
  outline-style: solid;
  box-shadow: 0 14px 40px #000a;
}
.mark { transform-box: fill-box; transform-origin: center; }
@media (max-width: 639px) { .house { width: min(84vw, calc((100dvh - 19rem) / 2)); } }
@media (max-height: 500px) { .house { width: calc(100dvh - 8.6rem); outline-width: 6px; } }
</style>
