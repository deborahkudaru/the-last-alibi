<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { sfx } from '../audio/sound'
import { PEOPLE } from '../data/board'
import { ENDING_STARS, stars } from '../game/searchRound'
import { STORIES } from '../levels'
import type { Character, Level } from '../levels/types'
import { useCaseStore } from '../stores/case'
import StarRow from './StarRow.vue'
import SuspectPortrait from './SuspectPortrait.vue'

const caseStore = useCaseStore()
const story = STORIES[0]!
const { levels } = story

interface Shot { tab: string; title: string; under: string; teaser: string; who?: Character; level: Level }

const shots = computed<Shot[]>(() =>
  levels.filter((level) => !level.secret || caseStore.isUnlocked(level)).map((level) => {
    const who = level.interrogation?.suspect
    const { name, role, teaser, tab } = level.profile
    return { tab: who ?? tab ?? name, title: who ?? name, under: who ? `${name}, ${role}` : role, teaser, who, level }
  }),
)

const nextIndex = computed(() => (caseStore.nextUp ? levels.indexOf(caseStore.nextUp) : shots.value.length - 1))
const shown = ref(nextIndex.value)
const leaving = ref(false)

const shot = computed(() => shots.value[shown.value]!)
const unlocked = computed(() => caseStore.isUnlocked(shot.value.level))
const best = computed(() => caseStore.best[shot.value.level.id])
const earned = computed(() => {
  const limit = shot.value.level.accusation?.finale ? Math.max(1, ...caseStore.endings.map((id) => ENDING_STARS[id])) : 3
  return Math.min(stars(best.value ?? 0), limit)
})
/** Somebody who can no longer be accused is only a shadow. */
const known = (who: Character) => (shot.value.level.accusation?.choices?.includes(who) ?? true) && levels.some((level) => level.interrogation?.suspect === who && caseStore.isUnlocked(level))

/** The last lie this suspect was caught in. Only shown once they have been questioned. */
const lie = computed(() => {
  if (!best.value) return undefined
  return shot.value.level.interrogation?.rounds.at(-1)?.testimony.filter((line) => line.brokenBy).at(-1)?.text
})

/**
 * All four stand in one line, and choosing somebody slides the line until they are in the middle.
 * For the accusation the line steps back, so everybody is in view.
 */
const people = computed(() =>
  PEOPLE.map((who) => {
    const index = shots.value.findIndex((s) => s.who === who)
    const alone = shot.value.who !== undefined
    const offset = alone ? index - shown.value : PEOPLE.indexOf(who) - 1.5
    const chosen = alone && offset === 0
    return {
      who, index, chosen, offset,
      mood: chosen && best.value ? ('broken' as const) : ('calm' as const),
      style: {
        '--at': offset, '--gap': alone ? 'var(--apart)' : 'var(--together)',
        '--size': chosen ? 1 : alone ? 0.74 - Math.abs(offset) * 0.06 : 0.62, zIndex: chosen ? 5 : 4 - Math.floor(Math.abs(offset)),
      },
      look: !known(who) ? 'silhouette' : chosen ? 'lit' : alone ? 'dim' : 'waiting',
    }
  }),
)

const pictures = levels.map(({ search }) => search.painting.url)

function show(index: number) {
  if (leaving.value || index === shown.value || !shots.value[index]) return
  shown.value = index
  sfx.lamp()
}

// The shutters slam before the chapter starts.
let timer: ReturnType<typeof setTimeout> | undefined
function start(target: Level) {
  if (leaving.value) return
  leaving.value = true
  sfx.door()
  timer = setTimeout(() => caseStore.play(target), 550)
}

const startLabel = computed(() => {
  const again = best.value ? ' again' : ''
  return shot.value.who ? `Question ${shot.value.who}${again}` : `Search ${shot.value.level.title.replace('The ', 'the ').replace(' Room', ' room')}${again}`
})
const firstLabel = computed(() => {
  const who = caseStore.nextUp?.interrogation?.suspect
  return who ? `Question ${who} first` : 'Make your accusation first'
})

function onKey(event: KeyboardEvent) {
  if (document.querySelector('dialog[open]')) return
  if (event.key === 'ArrowLeft') show(shown.value - 1)
  if (event.key === 'ArrowRight') show(shown.value + 1)
}

let swipeFrom = 0
function swipeEnd(event: PointerEvent) {
  const distance = event.clientX - swipeFrom
  if (event.pointerType !== 'mouse' && Math.abs(distance) > 50) show(shown.value - Math.sign(distance))
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  sfx.lamp()
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  clearTimeout(timer)
})
</script>

<template>
  <main class="flex h-dvh flex-col overflow-hidden bg-black">
    <header class="z-20 flex h-17 shrink-0 items-center justify-between gap-3 bg-black pr-18 pl-5 short:h-13 short:pr-16">
      <h1 class="font-display text-3xl whitespace-nowrap max-sm:text-2xl short:text-2xl">The suspects</h1>
      <button type="button" class="btn px-4! whitespace-nowrap max-sm:px-3!" @click="caseStore.go('board')">Your board</button>
    </header>

    <section class="relative flex min-h-0 flex-1 touch-pan-y flex-col overflow-hidden" @pointerdown="swipeFrom = $event.clientX" @pointerup="swipeEnd">
      <div class="stage relative min-h-0 flex-1 overflow-hidden" :class="{ together: !shot.who }">
      <!-- The rooms are side by side, so the camera pans from one to the next. -->
      <div class="pan absolute inset-0 flex" :style="{ transform: `translateX(${Math.min(shown, levels.length - 1) * -100}%)` }">
        <img v-for="picture in pictures" :key="picture" :src="picture" alt="" class="size-full shrink-0 object-cover blur-[3px] brightness-[.38]" />
      </div>
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_20%,#000c_85%)]" />

      <!-- The lamp swings hard whenever the line moves. -->
      <svg :key="`lamp-${shown}`" viewBox="0 0 600 640" preserveAspectRatio="xMidYMin meet" class="absolute top-0 left-1/2 h-full -translate-x-1/2 overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="cone" x2="0" y2="1"><stop stop-color="#e6eff5" stop-opacity=".66" /><stop offset=".6" stop-color="#b5cfe2" stop-opacity=".2" /><stop offset="1" stop-color="#b5cfe2" stop-opacity="0" /></linearGradient>
          <radialGradient id="bulb"><stop stop-color="#fff" /><stop offset=".3" stop-color="#e6eff5" stop-opacity=".6" /><stop offset="1" stop-color="#b5cfe2" stop-opacity="0" /></radialGradient>
        </defs>
        <g class="origin-top animate-swing">
          <g v-if="unlocked" class="switch-on"><path d="M262 40h76l230 600H32z" fill="url(#cone)" /><circle cx="300" cy="42" r="58" fill="url(#bulb)" /></g>
          <path d="M300-60v70" stroke="#0a121c" stroke-width="5" /><path d="M256 42q6-36 44-36t44 36z" fill="#1b2f45" /><path d="M256 42h88" stroke="#e8f1f9" stroke-width="3" />
        </g>
      </svg>

      <button
        v-for="p in people"
        :key="p.who"
        type="button"
        tabindex="-1"
        class="person absolute left-1/2 cursor-pointer"
        :class="{ behind: PEOPLE.indexOf(p.who) % 2 === 1 }"
        :style="p.style"
        :aria-label="`Show ${p.who}`"
        @click="show(p.index)"
      >
        <SuspectPortrait :who="p.who" :mood="p.mood" board aria-hidden="true" class="h-full" :class="p.look" />
        <span v-if="p.chosen && best" class="absolute top-[12%] left-[82%] block animate-slam border-4 border-white/85 bg-blood px-4 py-1 font-title text-3xl font-bold whitespace-nowrap text-white [animation-delay:.9s] max-sm:top-[3%] max-sm:right-[2%] max-sm:left-auto max-sm:px-3 max-sm:text-xl short:text-xl">Lied to you</span>
      </button>
      </div>

      <!-- Kept apart from the people, so words never cover anybody. -->
      <div :key="`words-${shown}`" class="relative z-10 flex shrink-0 flex-col items-center gap-2 border-t border-edge bg-black px-5 pt-4 pb-3 text-center short:grid short:grid-cols-[auto_auto] short:justify-center short:gap-x-8 short:gap-y-0 short:py-1.5" aria-live="polite">
        <h2 :class="shot.who ? 'sr-only' : 'animate-curtain font-display text-5xl leading-tight max-sm:text-4xl short:col-start-1 short:text-2xl'">{{ shot.title }}</h2>
        <p class="animate-curtain text-lg text-frost [animation-delay:.45s] short:col-start-1 short:text-base short:leading-tight">{{ shot.under }}</p>
        <p class="max-w-[52ch] animate-curtain text-balance font-title text-2xl leading-snug [animation-delay:.55s] max-sm:text-xl short:col-start-1 short:text-lg short:leading-tight">
          <q v-if="lie" class="struck">{{ lie }}</q>
          <template v-else-if="best && shot.level.accusation?.finale">You have found {{ caseStore.endings.length }} of 3 endings.</template>
          <template v-else-if="best">{{ shot.level.ending.question }}</template>
          <template v-else-if="unlocked">{{ shot.teaser }}</template>
          <template v-else-if="shot.who">Nobody has questioned {{ shot.who }} yet.</template>
          <template v-else>You are not ready to accuse anybody.</template>
        </p>
        <div class="mt-1 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 short:col-start-2 short:row-span-3 short:row-start-1 short:mt-0 short:flex-col short:gap-y-1">
          <button v-if="unlocked" type="button" class="btn px-6! text-lg short:text-base" :class="{ 'btn-main': !best }" @click="start(shot.level)">{{ startLabel }}</button>
          <button v-else-if="caseStore.nextUp" type="button" class="btn" @click="show(nextIndex)">{{ firstLabel }}</button>
          <span v-if="best" class="flex items-center gap-3"><StarRow :earned="earned" /> Best score {{ best }}</span>
        </div>
      </div>

      <!-- Shutters: open on arrival, slam on the way out. -->
      <div class="pointer-events-none absolute inset-x-0 top-0 z-20 h-1/2 bg-black" :class="leaving ? 'animate-shut-top' : 'animate-open-top'" />
      <div class="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1/2 bg-black" :class="leaving ? 'animate-shut-bottom' : 'animate-open-bottom'" />
    </section>

    <nav class="z-30 shrink-0 bg-black" aria-label="Choose a suspect">
      <ol class="flex justify-center sm:gap-4">
        <li v-for="(s, i) in shots" :key="s.tab">
          <button
            type="button"
            class="min-h-13 cursor-pointer border-t-2 px-4 font-title text-lg font-bold transition-colors hover:text-frost max-sm:px-1 max-sm:text-[13px] short:min-h-9 short:text-base"
            :class="shown === i ? 'border-frost text-frost' : 'border-transparent text-paper/85'"
            :aria-current="shown === i"
            @click="show(i)"
          >{{ s.tab }}</button>
        </li>
      </ol>
    </nav>
  </main>
</template>

<style scoped>
@reference '../style.css';

.stage { --apart: 29vw; --together: 21vw; }
.pan { transition: transform 0.8s cubic-bezier(0.3, 0.9, 0.3, 1); }
.person {
  bottom: 0;
  height: 84%;
  aspect-ratio: 400 / 460;
  transform-origin: bottom;
  transform: translate(calc(-50% + var(--at) * var(--gap)), var(--lift, 0)) scale(var(--size));
  transition: transform 0.7s cubic-bezier(0.3, 1.2, 0.4, 1);
}
@media (max-width: 639px) {
  .stage { --apart: 58vw; --together: 22vw; }
  /* Two rows, as in a group photo, so nobody hides a face. */
  .together .person:not(.behind) { z-index: 6 !important; }
  .together .behind { --lift: -27%; }
  /* Too close together here for everybody to hold up a board. */
  .together :deep(.name-board) { display: none; }
}
@media (orientation: landscape) and (max-height: 500px) {
  .stage { --apart: 26vw; --together: 19vw; }
}

/* The light is a hard switch, not a fade. */
.lit { animation: hold-dark 0.35s step-end; }
.dim { filter: brightness(0.3); }
.waiting { filter: brightness(0.7); }
.silhouette { filter: brightness(0) drop-shadow(0 0 2px #b5cfe2cc); }
.switch-on { animation: hold-off 0.35s step-end; }
@keyframes hold-dark { from { filter: brightness(0.12); } }
@keyframes hold-off { from { visibility: hidden; } }

/* A red line drawn through the lie, across however many lines it wraps to. */
.struck {
  background: linear-gradient(#e23b55, #e23b55) no-repeat 0 58% / 0 3px;
  animation: strike 0.9s 1.2s ease-in-out forwards;
}
@keyframes strike { to { background-size: 100% 3px; } }
</style>
