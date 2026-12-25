<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { paintedRoom } from '../art/painted'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()

const PAGE = { w: 250, h: 330 }
const HOME = { x: 355, y: 150 }
const SNAP = 44

/** Joshua's letter lies on the lamp already. The other two go on top of it. */
const LETTERS = [
  { name: "Emmanuel's note", x: 40, y: 120, turn: -9, lines: ['VICTOR WILL', 'SAY YOUR NAME', 'TONIGHT.'] },
  { name: 'Your invitation', x: 672, y: 118, turn: 8, lines: ['You are invited', 'to Rayfield.', '', 'Tonight, 9:00.', '', 'Victor Pam'] },
]
const sheets = ref(LETTERS.map((l) => ({ dx: l.x - HOME.x, dy: l.y - HOME.y, turn: l.turn, placed: false })))
const held = ref(-1)
const finished = ref(false)
const placed = computed(() => sheets.value.filter((s) => s.placed).length)
const message = computed(() =>
  finished.value ? 'One printer made all three. Victor never invited you.' : placed.value === 1 ? 'The same grey streak. Now the other one.' : "Hold them up to the light. Drag each page onto Joshua's letter.",
)

let grip = { x: 0, y: 0 }
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))

function where(event: PointerEvent) {
  const box = (event.currentTarget as Element).closest('svg')!.getBoundingClientRect()
  return { x: ((event.clientX - box.left) / box.width) * 960, y: ((event.clientY - box.top) / box.height) * 540 }
}

function grab(event: PointerEvent, i: number) {
  const sheet = sheets.value[i]!
  if (sheet.placed || finished.value) return
  const at = where(event)
  grip = { x: at.x - sheet.dx, y: at.y - sheet.dy }
  held.value = i
  sfx.wipe()
}

function drag(event: PointerEvent) {
  const sheet = sheets.value[held.value]
  if (!sheet) return
  const at = where(event)
  sheet.dx = at.x - grip.x
  sheet.dy = at.y - grip.y
}

function drop() {
  const sheet = sheets.value[held.value]
  held.value = -1
  if (!sheet || Math.hypot(sheet.dx, sheet.dy) > SNAP) return
  Object.assign(sheet, { dx: 0, dy: 0, turn: 0, placed: true })
  sfx.found(placed.value + 1)
  if (placed.value === sheets.value.length) finish()
}

function finish() {
  if (finished.value) return
  finished.value = true
  for (const sheet of sheets.value) Object.assign(sheet, { dx: 0, dy: 0, turn: 0, placed: true })
  sfx.sting()
  timer = setTimeout(() => emit('done'), 2600)
}
</script>

<template>
  <main class="flex h-dvh flex-col items-center justify-center gap-4 relative p-4 short:gap-2 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Three letters</h1>
      <p class="mt-1 short:mt-0 short:text-sm short:leading-tight" aria-live="polite">{{ message }}</p>
    </div>
    <svg
      viewBox="0 0 960 540"
      class="w-[min(60rem,100%,calc((100dvh-13rem)*16/9))] touch-none rounded-[3px] border border-edge select-none short:w-[calc((100dvh-6.5rem)*16/9)]"
      role="img"
      :aria-label="`${placed} of 2 pages lined up with Joshua's letter.`"
      @pointermove="drag"
      @pointerup="drop"
      @pointerleave="drop"
      @pointercancel="drop"
    >
      <defs>
        <radialGradient id="glow"><stop stop-color="#fff" /><stop offset=".45" stop-color="#ffe6b8" stop-opacity=".7" /><stop offset="1" stop-color="#ffcf8a" stop-opacity="0" /></radialGradient>
        <linearGradient id="grey-streak"><stop stop-color="#3a3632" stop-opacity="0" /><stop offset=".5" stop-color="#3a3632" stop-opacity=".6" /><stop offset="1" stop-color="#3a3632" stop-opacity="0" /></linearGradient>
        <g id="marks"><path d="M20 0h12v330H20z" fill="url(#grey-streak)" /><path d="M196 286q6-16 24-14 20 2 16 14-4 12-22 10-16 0-18-10z" fill="#3a3632" opacity=".4" /></g>
      </defs>
      <image :href="paintedRoom('closeup-table')" width="960" height="540" />
      <ellipse cx="480" cy="315" rx="330" ry="270" fill="url(#glow)" opacity=".8" />
      <g :transform="`translate(${HOME.x} ${HOME.y})`">
        <image :href="paintedRoom('paper')" width="250" height="330" preserveAspectRatio="none" />
        <text x="46" y="56" font-family="Courier New, monospace" font-weight="bold" font-size="17" fill="#1b2733"><tspan v-for="(t, i) in ['JOSHUA,', 'YOUR PARENTS DID', 'NOT DIE IN AN', 'ACCIDENT.']" :key="t" x="46" :dy="i ? 24 : 0">{{ t }}</tspan></text>
        <use href="#marks" />
        <text x="125" y="-14" text-anchor="middle" font-size="18" font-weight="bold" fill="#0f1a29" stroke="#eaf2f9" stroke-width="5" paint-order="stroke">Joshua's letter</text>
        <g
          v-for="(letter, i) in LETTERS"
          :key="letter.name"
          :transform="`translate(${sheets[i]!.dx} ${sheets[i]!.dy}) rotate(${i === held ? 0 : sheets[i]!.turn} 125 165)`"
          :class="sheets[i]!.placed ? '' : 'cursor-grab active:cursor-grabbing'"
          @pointerdown.prevent="grab($event, i)"
        >
          <path v-if="!sheets[i]!.placed" :d="`M6 9h${PAGE.w}v${PAGE.h}H6z`" fill="#000" opacity=".4" />
          <image :href="paintedRoom('paper')" width="250" height="330" preserveAspectRatio="none" :opacity="sheets[i]!.placed || i === held ? 0.55 : 1" /><path :d="`M0 0h${PAGE.w}v${PAGE.h}H0z`" fill="none" :stroke="i === held ? '#b5cfe2' : '#cbbca8'" stroke-width="2" />
          <text x="46" :y="i ? 172 : 168" :font-family="i ? 'Georgia, serif' : 'Courier New, monospace'" font-weight="bold" font-size="18" fill="#1b2733" :opacity="sheets[i]!.placed ? 0.5 : 1"><tspan v-for="(t, n) in letter.lines" :key="n" x="46" :y="(i ? 172 : 168) + n * 25">{{ t }}</tspan></text>
          <use href="#marks" />
          <text v-if="!sheets[i]!.placed" x="125" y="-14" text-anchor="middle" font-size="18" font-weight="bold" fill="#e8f1f9">{{ letter.name }}</text>
        </g>
        <g v-if="finished" fill="none" stroke="#d8364f" stroke-width="6"><ellipse cx="26" cy="165" rx="24" ry="150" /><ellipse cx="216" cy="284" rx="34" ry="24" /></g>
      </g>
    </svg>
    <div class="flex w-full max-w-xl items-center gap-4">
      <div class="h-3 flex-1 border border-edge bg-night"><div class="h-full bg-frost transition-[width]" :style="{ width: `${placed * 50}%` }" /></div>
      <!-- For anyone who cannot drag. -->
      <button type="button" class="btn" :disabled="finished" @click="finish">Line them up for me</button>
    </div>
  </main>
</template>
