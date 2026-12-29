<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { paintedRoom } from '../art/painted'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()

/** The four times in the camera's list, in order, and the picture that Kiki says belongs to each. */
const SLOTS = [
  { time: '6:12', shot: 'empty', right: 'Twelve past six. Nobody is here yet.' },
  { time: '6:50', shot: 'halima', right: "Ten to seven. Halima's car, the same as in the gate book." },
  { time: '8:31', shot: 'kene', right: 'Eight thirty-one. That is Kene.' },
  { time: '8:36', shot: 'jacket', right: 'Eight thirty-six. The cream jacket, and a hand in the air.' },
] as const
type Shot = (typeof SLOTS)[number]['shot']
const ALT: Record<Shot, string> = {
  empty: 'The drive and the closed gate. The black car, and nobody.',
  halima: 'A small red car has come in through the gate and hit a flowerpot.',
  kene: 'Kene, crouching beside the front wheel of the black car.',
  jacket: 'A man in a cream jacket beside the black car, waving, seen from behind.',
}
/** What Kiki says about a picture in the wrong place. */
const WRONG: Record<Shot, string> = {
  empty: 'That is the first picture of the evening, detective. Nobody had come.',
  halima: 'When did Halima drive in? It is in the gate book.',
  kene: 'That one is later, detective. At that time he was not at the gate.',
  jacket: 'The cream jacket was the last one. After that there was only the noise.',
}

const order = ref<Shot[]>(['jacket', 'kene', 'empty', 'halima'])
const chosen = ref<number | null>(null)
const placed = ref(new Set<Shot>())
const shown = ref(false)
const message = ref('')
const kiki = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))

const isPlaced = (i: number) => placed.value.has(order.value[i]!)
const finished = computed(() => placed.value.size === SLOTS.length)

function pick(i: number) {
  if (finished.value || isPlaced(i)) return
  if (chosen.value === null || chosen.value === i) {
    chosen.value = chosen.value === i ? null : i
    return sfx.key()
  }
  swap(chosen.value, i)
}

function swap(a: number, b: number) {
  const next = [...order.value]
  ;[next[a], next[b]] = [next[b]!, next[a]!]
  order.value = next
  chosen.value = null
  const right = [b, a].filter((i) => next[i] === SLOTS[i]!.shot)
  kiki.value = message.value = ''
  if (!right.length) {
    sfx.miss()
    // The third picture is the only one that can be too early or too late.
    kiki.value = next[b] === 'kene' && b === 3 ? 'A little earlier, detective. The cream jacket came after him.' : WRONG[next[b]!]
    return
  }
  placed.value = new Set([...placed.value, ...right.map((i) => next[i]!)])
  sfx.found(placed.value.size)
  message.value = SLOTS[right[0]!]!.right
  if (finished.value) finish()
}

function finish() {
  chosen.value = null
  order.value = SLOTS.map(({ shot }) => shot)
  placed.value = new Set(order.value)
  message.value = kiki.value = ''
  clearTimeout(timer)
  timer = setTimeout(() => {
    shown.value = true
    sfx.sting()
    kiki.value = 'That is nine minutes before the noise. I am sorry, detective.'
    timer = setTimeout(() => emit('done'), 4600)
  }, 1300)
}
</script>

<template>
  <main class="relative flex h-dvh flex-col items-center justify-center gap-3 p-4 short:gap-1.5 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">The gate camera</h1>
      <p class="mt-1 short:mt-0 short:text-sm short:leading-tight">The pictures are safe, but their times are mixed up. Tap two pictures to swap them.</p>
    </div>
    <div class="relative w-[min(58rem,100%,calc((100dvh-17rem)*16/9))] short:w-[calc((100dvh-9.5rem)*16/9)]">
      <ol class="grid grid-cols-2 gap-2 short:gap-1.5">
        <li v-for="(slot, i) in SLOTS" :key="slot.time">
          <button type="button" class="shot" :class="{ chosen: chosen === i, placed: isPlaced(i) }" :aria-pressed="chosen === i" :disabled="isPlaced(i)" @click="pick(i)">
            <img :key="order[i]" :src="paintedRoom(`closeup-camera-${order[i]}`)" :alt="ALT[order[i]!]" class="size-full animate-pop object-cover" />
            <span class="time">{{ slot.time }} pm</span>
          </button>
        </li>
      </ol>
      <div v-if="shown" class="shot placed absolute! inset-0 z-20 aspect-auto! h-full animate-pop">
        <img :src="paintedRoom('closeup-camera-kene')" :alt="ALT.kene" class="size-full origin-[88%_78%] scale-160 object-cover" />
        <span class="time text-2xl! short:text-lg!">Tonight, 8:31 pm</span>
      </div>
    </div>
    <p class="flex min-h-14 w-full max-w-2xl items-center justify-center text-center short:min-h-7" aria-live="polite">
      <span v-if="kiki" :key="kiki" class="inline-block animate-pop border-l-4 border-frost bg-night/90 px-4 py-1.5 text-left font-title text-lg leading-snug max-sm:text-base short:py-0.5 short:text-sm"><b class="mr-2 text-frost">Kiki</b>{{ kiki }}</span>
      <span v-else-if="message" :key="message" class="inline-block animate-pop font-title text-lg leading-snug max-sm:text-base short:text-sm">{{ message }}</span>
    </p>
    <!-- For anyone who would rather not. -->
    <button type="button" class="btn" :class="{ invisible: finished }" @click="finish">Let Kiki sort them</button>
  </main>
</template>

<style scoped>
@reference '../style.css';

.shot {
  @apply relative block aspect-video w-full cursor-pointer overflow-hidden rounded-[3px] border-2 border-edge bg-night p-0 transition-[border-color,box-shadow] hover:border-frost disabled:cursor-default;
  &::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(#0000 0 2px, #050b1640 2px 4px); }
}
.chosen { border-color: #fff; box-shadow: 0 0 0 2px #fff, 0 0 22px #bfe2ff; }
.placed { border-color: #58b4ff; box-shadow: 0 0 14px #58b4ff80; }
.time { @apply absolute bottom-1.5 left-1.5 z-10 bg-night/85 px-2 font-title text-lg font-bold text-frost tabular-nums max-sm:text-base short:bottom-1 short:left-1 short:px-1.5 short:text-sm; }
</style>
