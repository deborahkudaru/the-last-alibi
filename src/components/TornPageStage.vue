<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { paintedRoom } from '../art/painted'
import { sfx } from '../audio/sound'
import { useCaseStore } from '../stores/case'

const emit = defineEmits<{ done: [] }>()
/** A page of signatures, or a note with its words already on it. */
const isNote = useCaseStore().level.closeUp.kind === 'note'

const PAGE = { x: 230, y: 90, w: 500, h: 360 }
const COLUMNS = 3
const ROWS = 2
const CELL = { w: PAGE.w / COLUMNS, h: PAGE.h / ROWS }
const SNAP = 48

type Point = [number, number]

/** A ragged line between two corners. Both neighbours use the same one, so the pieces fit exactly. */
function tear(from: Point, to: Point, seed: number, outside: boolean): Point[] {
  const steps = 7
  return Array.from({ length: steps + 1 }, (_, i): Point => {
    const t = i / steps
    const jag = outside || i === 0 || i === steps ? 0 : (((seed * 31 + i * 17) % 23) - 11) * 1.1
    const across = from[0] === to[0]
    return [from[0] + (to[0] - from[0]) * t + (across ? jag : 0), from[1] + (to[1] - from[1]) * t + (across ? 0 : jag)]
  })
}
const corner = (c: number, r: number): Point => [c * CELL.w, r * CELL.h]
const level = (c: number, r: number) => tear(corner(c, r), corner(c + 1, r), c * 5 + r * 11 + 3, r === 0 || r === ROWS)
const upright = (c: number, r: number) => tear(corner(c, r), corner(c, r + 1), c * 7 + r * 13 + 8, c === 0 || c === COLUMNS)

const SHAPES = Array.from({ length: COLUMNS * ROWS }, (_, i) => {
  const c = i % COLUMNS
  const r = Math.floor(i / COLUMNS)
  const outline = [...level(c, r), ...upright(c + 1, r), ...level(c, r + 1).reverse(), ...upright(c, r).reverse()]
  return { cx: (c + 0.5) * CELL.w, cy: (r + 0.5) * CELL.h, path: `M${outline.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}Z` }
})

// Where the middle of each piece starts on the table, and how crooked it lies.
const START = [
  { x: 852, y: 396, turn: 14 }, { x: 108, y: 128, turn: -11 }, { x: 118, y: 408, turn: 9 },
  { x: 850, y: 136, turn: -16 }, { x: 655, y: 112, turn: 8 }, { x: 330, y: 432, turn: -7 },
]
const pieces = ref(START.map((s, i) => ({ dx: s.x - PAGE.x - SHAPES[i]!.cx, dy: s.y - PAGE.y - SHAPES[i]!.cy, turn: s.turn, placed: false })))
const held = ref(-1)
const finished = ref(false)
const placed = computed(() => pieces.value.filter((p) => p.placed).length)
// Placed pieces lie underneath, and the one being held is on top.
const order = computed(() =>
  pieces.value.map((_, i) => i).sort((a, b) => {
    const height = (i: number) => (i === held.value ? 2 : pieces.value[i]!.placed ? 0 : 1)
    return height(a) - height(b) || a - b
  }),
)

let grip = { x: 0, y: 0 }
let timer: ReturnType<typeof setTimeout> | undefined

function where(event: PointerEvent) {
  const box = (event.currentTarget as Element).closest('svg')!.getBoundingClientRect()
  return { x: ((event.clientX - box.left) / box.width) * 960, y: ((event.clientY - box.top) / box.height) * 540 }
}

function grab(event: PointerEvent, i: number) {
  const piece = pieces.value[i]!
  if (piece.placed || finished.value) return
  const at = where(event)
  grip = { x: at.x - piece.dx, y: at.y - piece.dy }
  held.value = i
  sfx.wipe()
}

function drag(event: PointerEvent) {
  const piece = pieces.value[held.value]
  if (!piece) return
  const at = where(event)
  piece.dx = at.x - grip.x
  piece.dy = at.y - grip.y
}

function drop() {
  const piece = pieces.value[held.value]
  held.value = -1
  if (piece && Math.hypot(piece.dx, piece.dy) < SNAP) {
    Object.assign(piece, { dx: 0, dy: 0, turn: 0, placed: true })
    sfx.found(Math.min(placed.value, 5))
    if (placed.value === pieces.value.length) finish()
  }
}

function finish() {
  if (finished.value) return
  finished.value = true
  for (const piece of pieces.value) Object.assign(piece, { dx: 0, dy: 0, turn: 0, placed: true })
  sfx.hint()
  timer = setTimeout(() => emit('done'), 1800)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <main class="flex h-dvh flex-col items-center justify-center gap-4 relative p-4 short:gap-2 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Somebody tore this up</h1>
      <p class="mt-1 short:mt-0 short:text-sm short:leading-tight">Drag the pieces back together.</p>
    </div>
    <svg
      viewBox="0 0 960 540"
      class="w-[min(60rem,100%,calc((100dvh-13rem)*16/9))] touch-none rounded-[3px] border border-edge select-none short:w-[calc((100dvh-6.5rem)*16/9)]"
      role="img"
      :aria-label="`A torn ${isNote ? 'note' : 'page'}. ${placed} of ${pieces.length} pieces in place.`"
      @pointermove="drag"
      @pointerup="drop"
      @pointerleave="drop"
      @pointercancel="drop"
    >
      <defs>
        <clipPath v-for="(shape, i) in SHAPES" :id="`piece-${i}`" :key="i"><path :d="shape.path" /></clipPath>
        <g id="signature" fill="none" stroke="#1d3c78" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
          <path d="M2 6q8 20 14 34Q30 14 40 2M54 34q3 3 0 3M72 42q4-20 10-38 24-6 22 8-4 14-28 12M112 34q-14-6-14 5t16-1l3-8q-3 10 6 10M126 40l4-12-1 6q8-10 11-4l-1 8q8-14 13-7l-1 9q6 0 12-6M0 52q80-12 170-4" />
        </g>
        <g v-if="isNote" id="page"><image :href="paintedRoom('closeup-note')" width="500" height="360" preserveAspectRatio="none" /></g>
        <g v-else id="page">
          <image :href="paintedRoom('paper')" width="500" height="360" preserveAspectRatio="none" />
          <path d="M0 62h500M0 120h500M0 178h500M0 236h500M0 294h500M0 352h500" stroke="#a9c0d8" stroke-width="2" /><path d="M46 0v360" stroke="#d08a9a" stroke-width="2" />
          <g v-for="(row, r) in [8, 66, 124, 182, 240, 298]" :key="r"><use href="#signature" :x="62 + (r % 2) * 10" :y="row" /><use href="#signature" :x="282 - (r % 3) * 8" :y="row + 2" :opacity="r < 2 ? 0.75 : 1" /></g>
        </g>
      </defs>
      <image :href="paintedRoom('closeup-table')" width="960" height="540" />
      <rect :x="PAGE.x" :y="PAGE.y" :width="PAGE.w" :height="PAGE.h" fill="#0006" stroke="#d9b98a88" stroke-width="3" stroke-dasharray="10 8" />
      <g :transform="`translate(${PAGE.x} ${PAGE.y})`">
        <g
          v-for="i in order"
          :key="i"
          :transform="`translate(${pieces[i]!.dx} ${pieces[i]!.dy}) rotate(${i === held ? 0 : pieces[i]!.turn} ${SHAPES[i]!.cx} ${SHAPES[i]!.cy})`"
          :class="pieces[i]!.placed ? '' : 'cursor-grab active:cursor-grabbing'"
          @pointerdown.prevent="grab($event, i)"
        >
          <path v-if="!pieces[i]!.placed" :d="SHAPES[i]!.path" fill="#000" opacity=".4" transform="translate(5 8)" />
          <g :clip-path="`url(#piece-${i})`"><use href="#page" /></g>
          <path :d="SHAPES[i]!.path" fill="none" :stroke="i === held ? '#b5cfe2' : '#fff8ea'" :stroke-width="i === held ? 4 : 1.5" />
        </g>
      </g>
    </svg>
    <div class="flex w-full max-w-xl items-center gap-4">
      <div class="h-3 flex-1 border border-edge bg-night"><div class="h-full bg-frost transition-[width]" :style="{ width: `${(placed / pieces.length) * 100}%` }" /></div>
      <!-- For anyone who cannot drag. -->
      <button type="button" class="btn" :disabled="finished" @click="finish">Tape it together</button>
    </div>
  </main>
</template>
