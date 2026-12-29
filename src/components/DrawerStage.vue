<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { objectUrl, paintedRoom } from '../art/painted'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()

/** The date on the first poster, which hangs in this room. */
const CODE = '0903'
/** What Kiki says after each wrong try. All of it is true. */
const TRIES = [
  'That is not it. He always said that nobody should forget the day KoboJar started.',
  'There is a poster on that wall, detective. It is from the first day.',
  'The day comes first, and then the month. All four numbers are at the bottom of the poster.',
]
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']

const typed = ref('')
const wrong = ref(0)
const refused = ref(false)
const open = ref(false)
const wall = ref(false)
const kiki = ref('It wants four numbers. He never told me that one.')
let timer: ReturnType<typeof setTimeout> | undefined

function type(key: string) {
  if (open.value || refused.value || typed.value.length === CODE.length) return
  wall.value = false
  typed.value += key
  sfx.key()
  if (typed.value.length === CODE.length) timer = setTimeout(check, 380)
}

function erase() {
  if (!open.value && !refused.value) typed.value = typed.value.slice(0, -1)
}

function check() {
  if (typed.value === CODE) return unlock()
  sfx.miss()
  refused.value = true
  kiki.value = TRIES[Math.min(wrong.value++, TRIES.length - 1)]!
  timer = setTimeout(() => {
    typed.value = ''
    refused.value = false
  }, 750)
}

function unlock() {
  if (open.value) return
  clearTimeout(timer)
  typed.value = CODE
  wall.value = refused.value = false
  open.value = true
  kiki.value = ''
  sfx.door()
  timer = setTimeout(() => {
    kiki.value = 'There it is.'
    sfx.hint()
    timer = setTimeout(() => emit('done'), 3000)
  }, 1100)
}

function onKey({ key }: KeyboardEvent) {
  if (/^\d$/.test(key)) type(key)
  else if (key === 'Backspace') erase()
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  clearTimeout(timer)
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <main class="relative flex h-dvh flex-col items-center justify-center gap-3 p-4 short:gap-1.5 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Tobe's drawer</h1>
      <p class="mt-1 short:mt-0 short:text-sm short:leading-tight">Four numbers will open it. The answer is in this room.</p>
    </div>
    <div class="relative aspect-video w-[min(56rem,100%,calc((100dvh-17rem)*16/9))] overflow-hidden rounded-[3px] border border-edge short:w-[calc((100dvh-8.5rem)*16/9)]">
      <img :src="paintedRoom('closeup-drawer-open')" alt="An open drawer. A passport, a ticket and foreign money." class="absolute inset-0 size-full" />
      <div class="absolute inset-0 transition-[opacity,translate] duration-1000" :class="{ 'translate-y-[14%] opacity-0': open }">
        <img :src="paintedRoom('closeup-drawer')" alt="" class="absolute inset-0 size-full" />
        <!-- On the dark glass in the picture. -->
        <div class="panel" :class="{ refused }" role="status" :aria-label="`${typed.length} of ${CODE.length} numbers`">
          <span v-for="(_, i) in CODE" :key="i" :class="{ next: i === typed.length }">{{ typed[i] ?? '' }}</span>
        </div>
      </div>
      <div v-if="wall" class="absolute inset-0 bg-[radial-gradient(#33414f,#10171f)]">
        <img :src="objectUrl('first-day')" alt="The first KoboJar poster. Day one, 09.03." class="absolute top-[3%] left-1/2 h-[94%] -translate-x-1/2 border-[6px] border-[#0b0e12] shadow-[0_10px_30px_#000b]" />
      </div>
    </div>
    <p class="flex min-h-14 w-full max-w-2xl items-center justify-center text-center short:min-h-7" aria-live="polite">
      <span v-if="kiki" :key="kiki" class="inline-block animate-pop border-l-4 border-frost bg-night/90 px-4 py-1.5 text-left font-title text-lg leading-snug max-sm:text-base short:py-0.5 short:text-sm"><b class="mr-2 text-frost">Kiki</b>{{ kiki }}</span>
    </p>
    <div class="flex w-full flex-wrap items-center justify-center gap-1.5" :class="{ invisible: open }">
      <div class="grid grid-cols-[repeat(11,2.75rem)] gap-1.5 max-sm:w-full max-sm:grid-cols-6 short:grid-cols-[repeat(11,2.4rem)] short:gap-1">
        <button v-for="key in KEYS" :key="key" type="button" class="btn min-w-0! px-0! text-xl!" @click="type(key)">{{ key }}</button>
        <button type="button" class="btn min-w-0! px-0! text-xl!" aria-label="Erase the last number" @click="erase">&#x2190;</button>
      </div>
      <button type="button" class="btn" @click="wall = !wall">{{ wall ? 'See the drawer' : 'See the wall' }}</button>
      <button v-if="wrong >= 3" type="button" class="btn" @click="unlock">Force it</button>
    </div>
  </main>
</template>

<style scoped>
@reference '../style.css';

.panel {
  position: absolute; left: 33.6%; top: 44.1%; width: 32.8%; height: 17%;
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 6%; padding: 1.6% 6%; container-type: size;
  span { @apply grid place-items-center border-b-2 border-[#58b4ff66] font-title font-bold text-[#bfe6ff]; font-size: 62cqh; line-height: 1; text-shadow: 0 0 14px #58b4ff; }
  .next { @apply border-[#bfe6ff]; }
}
.refused { animation: no 0.4s; span { @apply border-[#ff6b7a] text-[#ff9aa8]; text-shadow: 0 0 14px #ff4d61; } }
@keyframes no { 25% { translate: -2.5% 0; } 75% { translate: 2.5% 0; } }
@media (prefers-reduced-motion: reduce) { .refused { animation: none; } }
</style>
