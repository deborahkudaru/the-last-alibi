<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { loadAll } from '../art/warmUp'
import { useCaseStore, type Stage } from '../stores/case'
import LoadingBar from './LoadingBar.vue'

const props = defineProps<{ stage: Stage; pictures: string[] }>()
const emit = defineEmits<{ ready: [] }>()
const { level, story } = useCaseStore()

/** Quick loads stay a plain cut to black. Once the lamp is showing, it stays long enough to be seen. */
const HIDDEN = 250
const SHOWN = 700
/** The title page is only a picture and some buttons. On a slow connection it opens without waiting, and the picture follows. */
const TITLE_WAITS = 3000

const done = ref(0)
const failed = ref(false)
const progress = computed(() => done.value / props.pictures.length)
const title = computed(() => ({
  title: story.title,
  levels: 'The suspects',
  board: 'Your board',
  closeUp: 'A closer look',
  interrogation: level.interrogation?.suspect,
  accusation: 'The accusation',
  replay: 'What really happened',
}[props.stage as string] ?? level.title))

let gone = false
let timer: ReturnType<typeof setTimeout> | undefined
const opened = performance.now()

async function load() {
  failed.value = false
  done.value = 0
  const results = await loadAll(props.pictures, () => done.value++)
  if (gone) return
  if (results.some((r) => r.status === 'rejected')) return void (failed.value = true)
  const age = performance.now() - opened
  timer = setTimeout(() => emit('ready'), age < HIDDEN ? 0 : Math.max(250, SHOWN - age))
}

const retry = () => failed.value && load()
window.addEventListener('online', retry)
void load()
const enough = props.stage === 'title' ? setTimeout(() => emit('ready'), TITLE_WAITS) : undefined
onBeforeUnmount(() => {
  gone = true
  clearTimeout(timer)
  clearTimeout(enough)
  window.removeEventListener('online', retry)
})
</script>

<template>
  <main class="fixed inset-0 bg-night">
    <div class="late flex h-full flex-col items-center justify-center gap-6 p-6 short:gap-3" :style="{ '--lit': 0.25 + progress * 0.75 }">
      <div class="glow" />
      <!-- The lamp from the questioning. It warms up as the page arrives. -->
      <svg viewBox="0 0 120 150" class="lamp h-40 short:h-24" aria-hidden="true">
        <path d="M60 0v44" stroke="#465664" stroke-width="3" />
        <path d="M50 44h20v14H50z" fill="#465664" />
        <path d="M18 92c4-24 20-34 42-34s38 10 42 34z" fill="#1b242c" stroke="#5d7080" stroke-width="2" />
        <circle cx="60" cy="98" r="15" class="bulb" />
      </svg>
      <h1 class="relative font-display text-5xl leading-none [text-shadow:0_3px_18px_#000] max-sm:text-4xl short:text-4xl">{{ title }}</h1>
      <div v-if="failed" role="alert" class="relative flex flex-col items-center gap-3 text-center">
        <p>The connection dropped before everything arrived.</p>
        <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <button type="button" class="btn btn-main" @click="load">Try again</button>
          <button type="button" class="link" @click="emit('ready')">Carry on without the pictures</button>
        </div>
      </div>
      <LoadingBar v-else :progress="progress" class="relative w-full" />
    </div>
  </main>
</template>

<style scoped>
.late { animation: late 0.25s step-end; }
@keyframes late { from { visibility: hidden; } }
.glow {
  position: absolute;
  inset: 0;
  opacity: var(--lit);
  background: radial-gradient(ellipse 60% 55% at 50% 38%, #b5cfe240, transparent 70%);
  transition: opacity 0.4s;
}
.lamp { position: relative; transform-origin: 50% 0; animation: hang 4s ease-in-out infinite; }
.bulb { fill: #e6eff5; opacity: var(--lit); filter: drop-shadow(0 0 14px #b5cfe2); transition: opacity 0.4s; }
@keyframes hang { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
</style>
