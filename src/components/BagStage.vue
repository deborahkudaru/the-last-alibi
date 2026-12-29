<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { objectUrl, paintedRoom } from '../art/painted'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()

/** What is in the big part, in the order it comes out, and where it is put on the bench. */
const THINGS = [
  { id: 'laptop', x: 132, y: 428, size: 190, text: 'A laptop. It wants a password.' },
  { id: 'headphones', x: 772, y: 420, size: 138, text: 'Headphones. The big kind, for people who do not want to talk.' },
  { id: 'flask', x: 886, y: 402, size: 176, text: 'A flask of water. It is nearly empty. That is everything he told you about.' },
]
/** The zip of the small pocket, from the pull to the far end. */
const ZIP = { from: 498, to: 650 }
const zipY = (x: number) => 366 + 6 * Math.sin(((x - 510) / 142) * Math.PI) * 0.5 - 16 * Math.max(0, (x - 510) / 142) ** 2

const out = ref(0)
const pulled = ref(0)
const holding = ref(false)
const finished = ref(false)
const message = ref('He told you to look at everything. Tap the bag to take things out.')
const kiki = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))

const pull = computed(() => ZIP.from + (ZIP.to - ZIP.from) * pulled.value)
/** The pocket opens behind the pull. */
const gap = computed(() => {
  const steps = 14
  const at = (i: number) => ZIP.from + 6 + (pull.value - ZIP.from - 6) * (i / steps)
  const wide = 17 * Math.min(1, pulled.value * 1.4)
  const side = (up: number) => Array.from({ length: steps + 1 }, (_, i) => `${at(i).toFixed(1)} ${(zipY(at(i)) + up * wide * Math.sin((i / steps) * Math.PI) ** 0.7).toFixed(1)}`)
  return `M${side(-0.55).join('L')}L${side(1).reverse().join('L')}Z`
})

function takeOut() {
  if (finished.value || out.value === THINGS.length) return
  message.value = THINGS[out.value]!.text
  out.value++
  sfx.wipe()
  sfx.found(out.value)
  if (out.value === THINGS.length) timer = setTimeout(() => (kiki.value = 'There is a small pocket in front, detective.'), 1500)
}

const across = (event: PointerEvent) => {
  const box = (event.currentTarget as SVGGraphicsElement).ownerSVGElement!.getBoundingClientRect()
  return ((event.clientX - box.left) / box.width) * 960
}
let grabbed = 0
function grab(event: PointerEvent) {
  if (finished.value) return
  ;(event.currentTarget as Element).setPointerCapture(event.pointerId)
  holding.value = true
  grabbed = across(event) - pull.value
}
let clicks = 0
function drag(event: PointerEvent) {
  if (!holding.value || finished.value) return
  const to = Math.min(1, Math.max(0, (across(event) - grabbed - ZIP.from) / (ZIP.to - ZIP.from)))
  if (to <= pulled.value) return
  pulled.value = to
  if (Math.floor(to * 12) > clicks) {
    clicks = Math.floor(to * 12)
    sfx.zip()
  }
  if (to > 0.93) finish()
}

function finish() {
  if (finished.value) return
  finished.value = true
  holding.value = false
  pulled.value = 1
  out.value = THINGS.length
  clearTimeout(timer)
  sfx.clink()
  sfx.sting()
  message.value = ''
  kiki.value = 'That opens the spare gas cylinder. It should be on a hook in the kitchen.'
  timer = setTimeout(() => emit('done'), 4200)
}
</script>

<template>
  <main class="relative flex h-dvh flex-col items-center justify-center gap-3 p-4 short:gap-1.5 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Kene's bag</h1>
      <p class="mt-1 min-h-[1.5em] max-sm:min-h-[3em] short:mt-0 short:min-h-0 short:text-sm short:leading-tight" aria-live="polite">{{ message }}</p>
    </div>
    <svg viewBox="0 0 960 540" class="w-[min(60rem,100%,calc((100dvh-15rem)*16/9))] rounded-[3px] touch-none border border-edge select-none short:w-[calc((100dvh-9.5rem)*16/9)]" role="img" aria-label="A black bag on a workbench. It has one big part, which is open, and a small pocket in front with a zip.">
      <defs>
        <clipPath id="tab"><path d="M487 356q11-8 23 0l1 20-3 30q-9 7-18 0l-1-28z" /></clipPath>
        <clipPath id="cloth"><path d="M514 352h30v58h-30z" /></clipPath>
        <linearGradient id="inside" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#010203" /><stop offset="1" stop-color="#15181d" /></linearGradient>
        <radialGradient id="shine"><stop stop-color="#cfe8ff" stop-opacity=".55" /><stop offset="1" stop-color="#cfe8ff" stop-opacity="0" /></radialGradient>
      </defs>
      <image :href="paintedRoom('closeup-bag')" width="960" height="540" />
      <!-- Cloth where the pull was, then the open pocket, then the pull in its new place. -->
      <template v-if="pulled > 0">
        <image :href="paintedRoom('closeup-bag')" width="960" height="540" clip-path="url(#cloth)" x="0" transform="translate(-28 0)" />
        <path :d="gap" fill="url(#inside)" stroke="#6b6253" stroke-width="1.6" stroke-linejoin="round" />
      </template>
      <image :href="paintedRoom('closeup-bag')" width="960" height="540" clip-path="url(#tab)" :transform="`translate(${pull - ZIP.from} ${zipY(pull) - zipY(ZIP.from)})`" />

      <g class="things">
        <image v-for="thing in THINGS.slice(0, out)" :key="thing.id" :href="objectUrl(thing.id)" :x="thing.x - thing.size / 2" :y="thing.y - thing.size / 2" :width="thing.size" :height="thing.size" class="thing" />
      </g>

      <path d="M418 262Q400 130 470 108L620 100Q690 130 668 232L650 300 420 306Z" fill="#fff" fill-opacity="0" class="cursor-pointer" @click="takeOut" />
      <path d="M468 326H672V482H468Z" fill="#fff" fill-opacity="0" class="pocket" :class="holding ? 'cursor-grabbing' : 'cursor-grab'" @pointerdown="grab" @pointermove="drag" @pointerup="holding = false" @pointercancel="holding = false" />
      <!-- Which way it goes. -->
      <g v-if="out === THINGS.length && !holding && !finished" class="arrow" fill="none" stroke="#dff1ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M530 428H606M588 412L606 428 588 444" /></g>

      <g v-if="finished" class="found">
        <rect width="960" height="540" fill="#04070d" opacity=".55" />
        <circle cx="560" cy="270" r="250" fill="url(#shine)" />
        <image :href="objectUrl('cylinder-key')" x="420" y="130" width="280" height="280" />
      </g>
    </svg>
    <p class="flex min-h-14 w-full max-w-2xl items-center justify-center text-center short:min-h-7" aria-live="polite">
      <span v-if="kiki" :key="kiki" class="inline-block animate-pop border-l-4 border-frost bg-night/90 px-4 py-1.5 text-left font-title text-lg leading-snug max-sm:text-base short:py-0.5 short:text-sm"><b class="mr-2 text-frost">Kiki</b>{{ kiki }}</span>
    </p>
    <!-- For anyone who cannot drag. -->
    <button type="button" class="btn" :class="{ invisible: finished }" @click="finish">Turn it upside down</button>
  </main>
</template>

<style scoped>
.things, .found image { filter: drop-shadow(0 9px 7px #000c); }
.thing { animation: put 0.35s cubic-bezier(0.2, 0.9, 0.3, 1) both; }
@keyframes put { from { transform: translateY(-90px); } }
.found { animation: lift 0.4s cubic-bezier(0.2, 1.5, 0.4, 1) both; transform-origin: 575px 372px; }
@keyframes lift { from { transform: scale(0.3); } }
.arrow { animation: nudge 1.4s ease-in-out infinite; filter: drop-shadow(0 1px 3px #000); }
@keyframes nudge { 50% { transform: translateX(14px); } }
@media (prefers-reduced-motion: reduce) { .thing, .found, .arrow { animation: none; } }
</style>
