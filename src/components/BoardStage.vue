<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { sfx } from '../audio/sound'
import { BOARD, cardSize, type CardId, findDeduction, PEOPLE } from '../data/board'
import { EVIDENCE, isEvidenceId } from '../data/evidence'
import { LEVELS, nextLabel } from '../levels'
import type { Character } from '../levels/types'
import { useCaseStore } from '../stores/case'
import EvidenceArt from './EvidenceArt.vue'
import SuspectPortrait from './SuspectPortrait.vue'

const caseStore = useCaseStore()
const viewport = useTemplateRef('viewport')

const scale = ref(1)
const selected = ref<CardId | null>(null)
const hinted = ref<CardId | null>(null)
const dragging = ref<CardId | null>(null)
const START_TEXT = 'Tap two things that belong together to tie a string between them. Drag to move things around.'
const message = ref<{ kind: 'info' | 'proven' | 'theory'; text: string }>({ kind: 'info', text: START_TEXT })

const isPerson = (id: CardId): id is Character => (PEOPLE as CardId[]).includes(id)

function nameOf(id: CardId) {
  return isEvidenceId(id) ? (id === 'victor' ? 'Victor Pam' : EVIDENCE[id].name) : id
}

function about(id: CardId) {
  if (isEvidenceId(id)) return EVIDENCE[id].note
  const { profile } = LEVELS.find((level) => level.interrogation?.suspect === id)!
  return `${profile.name}. ${profile.role}.`
}

// A small fixed tilt per card, so the board looks pinned by hand.
const tilt = (id: string) => ([...id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 9) - 4

const cards = computed(() =>
  caseStore.boardCards.map((id) => {
    const [x, y] = caseStore.cardAt(id)
    return { id, x, y, ...cardSize(id), name: nameOf(id), tilt: tilt(id) }
  }),
)

const strings = computed(() =>
  caseStore.strings.map(([a, b]) => {
    const pin = (id: CardId) => {
      const [x, y] = caseStore.cardAt(id)
      return { x: x + cardSize(id).w / 2, y: y + 9 }
    }
    const [from, to] = [pin(a), pin(b)]
    const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
    return {
      a, b, middle: { x: middle.x, y: middle.y + 12 },
      path: `M${from.x} ${from.y}Q${middle.x} ${middle.y + 24} ${to.x} ${to.y}`,
      proven: caseStore.isProven(a, b),
    }
  }),
)

function tie(id: CardId) {
  hinted.value = null
  if (selected.value === null) {
    selected.value = id
    message.value = { kind: 'info', text: about(id) }
    return
  }
  const other = selected.value
  selected.value = null
  if (other === id) {
    message.value = { kind: 'info', text: START_TEXT }
    return
  }
  caseStore.addString(other, id)
  describe(other, id)
  if (caseStore.isProven(other, id)) sfx.evidence()
  else sfx.wipe()
}

function describe(a: CardId, b: CardId) {
  message.value = caseStore.isProven(a, b)
    ? { kind: 'proven', text: findDeduction(a, b)!.note }
    : { kind: 'theory', text: `${nameOf(a)} and ${nameOf(b)}: a theory. Nothing proves it yet.` }
}

function touchString(a: CardId, b: CardId) {
  if (caseStore.isProven(a, b)) return describe(a, b)
  caseStore.cutString(a, b)
  message.value = { kind: 'info', text: 'You cut that string.' }
  sfx.wipe()
}

function hint() {
  const open = caseStore.openDeductions[0]
  selected.value = null
  if (!open) return
  hinted.value = open.between[0]
  message.value = { kind: 'info', text: `${nameOf(open.between[0])} belongs with something else on this board.` }
  // On a phone the card may be off screen.
  document.getElementById(`card-${hinted.value}`)?.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' })
  sfx.hint()
}

// Dragging. A press that does not move counts as a tap, which the click handler deals with.
let grip = { x: 0, y: 0, startX: 0, startY: 0 }
let pressed: CardId | null = null
let justDragged = false

function press(event: PointerEvent, id: CardId) {
  const [x, y] = caseStore.cardAt(id)
  pressed = id
  justDragged = false
  grip = { x: event.clientX / scale.value - x, y: event.clientY / scale.value - y, startX: event.clientX, startY: event.clientY }
  ;(event.currentTarget as Element).setPointerCapture(event.pointerId)
}

function move(event: PointerEvent) {
  if (!pressed) return
  if (!dragging.value && Math.hypot(event.clientX - grip.startX, event.clientY - grip.startY) < 7) return
  dragging.value = pressed
  justDragged = true
  const { w, h } = cardSize(pressed)
  const clamp = (value: number, max: number) => Math.round(Math.min(Math.max(value, 8), max - 8))
  caseStore.moveCard(
    pressed,
    clamp(event.clientX / scale.value - grip.x, BOARD.width - w),
    clamp(event.clientY / scale.value - grip.y, BOARD.height - h),
  )
}

function release() {
  if (dragging.value) caseStore.save()
  pressed = null
  dragging.value = null
}

function click(id: CardId) {
  if (justDragged) justDragged = false
  else tie(id)
}

let observer: ResizeObserver | undefined
onMounted(() => {
  // Fit the whole board on big screens. On phones keep it readable and let it scroll.
  observer = new ResizeObserver(([entry]) => {
    if (!entry) return
    const { width, height } = entry.contentRect
    scale.value = Math.max(Math.min(width / BOARD.width, height / BOARD.height), 0.56)
  })
  observer.observe(viewport.value!)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <main class="flex h-dvh flex-col bg-night">
    <header class="flex min-h-16 shrink-0 items-center gap-5 px-4 pr-20 short:min-h-13">
      <h1 class="font-display text-3xl whitespace-nowrap max-sm:text-2xl short:text-2xl">Your board</h1>
      <p class="text-frost">{{ caseStore.provenCount }} of {{ caseStore.provenCount + caseStore.openDeductions.length }} proven</p>
    </header>

    <div ref="viewport" class="grid min-h-0 flex-1 overflow-auto border-y border-edge bg-[#0b1016]">
      <div class="relative m-auto" :style="{ width: `${BOARD.width * scale}px`, height: `${BOARD.height * scale}px` }">
        <div
          class="absolute top-0 left-0 origin-top-left bg-[#1d2832] bg-[radial-gradient(#33424f_1.5px,transparent_2px),radial-gradient(ellipse_at_center,#2f3f4c,#141b22)] bg-size-[22px_22px,100%_100%]"
          :style="{ width: `${BOARD.width}px`, height: `${BOARD.height}px`, transform: `scale(${scale})` }"
        >
          <button
            v-for="card in cards"
            :id="`card-${card.id}`"
            :key="card.id"
            type="button"
            class="group absolute cursor-grab touch-none bg-[#e9e4d8] p-2 text-[#101b29] shadow-[4px_7px_10px_#0008] select-none active:cursor-grabbing"
            :class="{ 'z-10': dragging === card.id, 'outline-6 outline-frost': selected === card.id, 'animate-pulse outline-6 outline-[#ffd479]': hinted === card.id }"
            :style="{ left: `${card.x}px`, top: `${card.y}px`, width: `${card.w}px`, height: `${card.h}px`, rotate: `${dragging === card.id ? 0 : card.tilt}deg` }"
            :aria-pressed="selected === card.id"
            @pointerdown="press($event, card.id)"
            @pointermove="move"
            @pointerup="release"
            @pointercancel="release"
            @click="click(card.id)"
          >
            <span class="pointer-events-none flex h-full flex-col">
              <span class="grid min-h-0 flex-1 place-items-end justify-center overflow-hidden bg-[radial-gradient(#4e6070,#1b242c)]">
                <SuspectPortrait v-if="isPerson(card.id)" :who="card.id" mood="calm" aria-hidden="true" class="h-36" />
                <EvidenceArt v-else :id="card.id" class="h-full border-0! bg-none! object-contain" />
              </span>
              <span class="pt-1 text-center font-title leading-tight font-bold" :class="isPerson(card.id) || card.id === 'victor' ? 'text-2xl' : 'text-[17px]'">{{ card.name }}</span>
            </span>
          </button>

          <svg class="pointer-events-none absolute inset-0 z-20 size-full" aria-hidden="true">
            <template v-for="line in strings" :key="`${line.a}-${line.b}`">
              <path :d="line.path" fill="none" stroke="#000" stroke-width="5" opacity=".35" transform="translate(3 5)" />
              <path :d="line.path" fill="none" :stroke="line.proven ? '#e23b55' : '#d5d9da'" :stroke-width="line.proven ? 5 : 3" :stroke-dasharray="line.proven ? undefined : '12 9'" />
            </template>
            <g v-for="card in cards" :key="card.id" :transform="`translate(${card.x + card.w / 2} ${card.y + 9})`"><circle cx="2" cy="4" r="9" fill="#000" opacity=".35" /><circle r="9" fill="#e23b55" /><circle cx="-3" cy="-3" r="3" fill="#ffb3c0" /></g>
          </svg>

          <button
            v-for="line in strings"
            :key="`${line.a}-${line.b}`"
            type="button"
            class="absolute z-30 grid size-10 -translate-1/2 cursor-pointer place-items-center rounded-full border-3 text-xl font-bold"
            :class="line.proven ? 'border-[#e23b55] bg-[#4a0f1b] text-white' : 'border-[#d5d9da] bg-night text-paper'"
            :style="{ left: `${line.middle.x}px`, top: `${line.middle.y}px` }"
            :aria-label="line.proven ? `Proven: ${nameOf(line.a)} and ${nameOf(line.b)}. Read why.` : `Cut the string between ${nameOf(line.a)} and ${nameOf(line.b)}`"
            @click="touchString(line.a, line.b)"
          >
            <svg viewBox="0 0 20 20" class="size-5" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path v-if="line.proven" d="M4 11l4 4 8-10" /><path v-else d="M5 5l10 10M15 5L5 15" /></svg>
          </button>
        </div>
      </div>
    </div>

    <footer class="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 bg-panel px-4 py-3 short:py-1.5">
      <p class="min-h-[3em] min-w-0 flex-1 basis-80 content-center font-title text-lg leading-snug short:min-h-0 short:text-base" aria-live="polite">
        <b v-if="message.kind === 'proven'" class="text-[#ff8095]">Connected. </b>{{ message.text }}
      </p>
      <div class="flex flex-wrap gap-3">
        <button type="button" class="btn" :disabled="caseStore.openDeductions.length === 0" @click="hint">Hint</button>
        <button type="button" class="btn" @click="caseStore.go('levels')">All suspects</button>
        <button v-if="caseStore.nextUp" type="button" class="btn btn-main" @click="caseStore.play(caseStore.nextUp)">{{ nextLabel(caseStore.nextUp) }}</button>
      </div>
    </footer>
  </main>
</template>
