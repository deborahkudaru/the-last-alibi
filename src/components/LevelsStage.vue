<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { faceAt, paintedPerson } from '../art/painted'
import { sfx } from '../audio/sound'
import { ENDING_STARS, stars } from '../game/searchRound'
import type { Character, Level } from '../levels/types'
import { useCaseStore } from '../stores/case'
import StarRow from './StarRow.vue'

const caseStore = useCaseStore()
const { story, people: PEOPLE } = caseStore
const { levels } = story

interface Shot { tab: string; teaser: string; who?: Character; level: Level }

const shots = computed<Shot[]>(() =>
  levels.filter((level) => !level.secret || caseStore.isUnlocked(level)).map((level) => {
    const who = level.interrogation?.suspect
    const { name, teaser, tab } = level.profile
    return { tab: who ?? tab ?? name, teaser, who, level }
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
/** Somebody who can no longer be accused, or has not been met yet, is only a shadow. */
const known = (who: Character, level: Level) => ((level.accusation?.choices?.includes(who) ?? true) || level.accusation?.beside?.includes(who)) && levels.some((l) => l.interrogation?.suspect === who && caseStore.isUnlocked(l))

/** The last lie this suspect was caught in. Only shown once they have been questioned. */
const lie = computed(() => {
  if (!best.value) return undefined
  return shot.value.level.interrogation?.rounds.at(-1)?.testimony.filter((line) => line.brokenBy).at(-1)?.text
})

/** Each suspect waits in their own room, and the camera slides from one room to the next. */
const scenes = computed(() =>
  shots.value.map(({ who, level, tab }) => ({
    tab,
    room: level.cover?.talk ?? level.search.painting.talk,
    who,
    thumb: who ? paintedPerson(who, 'calm') : (level.cover?.room ?? level.search.painting.url),
    hidden: who ? !known(who, level) : !caseStore.isUnlocked(level),
  })),
)

/** The one being looked at is sharp. The others wait at the sides, out of focus, and all four step in for the accusation. */
const people = computed(() => {
  const { who, level } = shot.value
  return PEOPLE.map((person, i) => {
    const steps = i - (who ? PEOPLE.indexOf(who) : (PEOPLE.length - 1) / 2)
    const index = shots.value.findIndex((s) => s.who === person)
    const questioned = who && index >= 0 && caseStore.best[shots.value[index]!.level.id]
    return {
      who: person,
      index,
      url: paintedPerson(person, questioned ? 'broken' : 'calm'),
      style: { ...faceAt(person), '--at': steps },
      looks: { shadow: !known(person, level), aside: who && steps, far: who && Math.abs(steps) > 1, behind: !who && i % 2 === 1 },
    }
  })
})

function show(index: number) {
  if (leaving.value || index === shown.value || !shots.value[index]) return
  shown.value = index
  sfx.lamp()
}

/** Goes to whoever's face is nearest the tap. The pictures overlap, so the one on top may not be the one that was meant. */
function tapped(event: MouseEvent) {
  const figures = [...(event.currentTarget as HTMLElement).children]
  const far = people.value.map((p, i) => {
    const box = figures[i]!.getBoundingClientRect()
    return Math.abs(box.left + box.width * p.style['--across'] - event.clientX)
  })
  show(people.value[far.indexOf(Math.min(...far))]!.index)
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
  const { start } = shot.value.level.profile
  if (start) return start + again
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
  <main class="relative h-dvh touch-pan-y overflow-hidden bg-night" @pointerdown="swipeFrom = $event.clientX" @pointerup="swipeEnd">
    <div class="pan absolute inset-0 flex" :style="{ transform: `translateX(${shown * -100}%)` }" aria-hidden="true">
      <div v-for="(scene, i) in scenes" :key="scene.tab" class="scene relative size-full shrink-0 overflow-hidden" :class="i === shown ? 'lit' : 'dim'">
        <img fetchpriority="high" :src="scene.room" alt="" class="absolute inset-0 size-full object-cover object-[50%_22%]" />
        <div class="absolute inset-0" :class="scene.hidden ? 'bg-night/60' : 'bg-night/30'" />
      </div>
    </div>
    <div class="absolute inset-0 isolate" :class="shot.who ? 'alone' : 'together'" aria-hidden="true" @click="tapped">
      <div v-for="p in people" :key="p.who" class="figure" :class="p.looks" :style="p.style"><img fetchpriority="high" :src="p.url" alt="" /></div>
    </div>
    <div class="shade pointer-events-none absolute inset-0" />

    <header class="absolute inset-x-0 top-0 z-10 flex h-17 items-center justify-between gap-3 pr-18 pl-5 short:h-13 short:pr-16">
      <h1 class="font-display text-3xl whitespace-nowrap [text-shadow:0_2px_10px_#000] max-sm:text-2xl short:text-2xl">The suspects</h1>
      <button type="button" class="btn rounded-full! px-4! whitespace-nowrap" @click="caseStore.go('board')">Your board</button>
    </header>

    <div class="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-4 px-4 pb-3 text-center max-sm:gap-3 short:top-13 short:left-[46%] short:justify-between short:gap-1 short:pb-2">
      <!-- Always below the face, never over it. -->
      <div :key="shown" class="flex flex-col items-center gap-2 short:my-auto short:gap-1" aria-live="polite">
        <span v-if="best && shot.who" class="animate-slam border-2 border-white/85 bg-blood px-3 font-title text-xl font-bold text-white [animation-delay:.8s] short:text-base">Lied to you</span>
        <h2 class="animate-curtain font-display text-7xl leading-none [text-shadow:0_3px_18px_#000] max-sm:text-5xl short:text-4xl">{{ shot.level.profile.name }}</h2>
        <p class="animate-curtain text-lg text-frost [animation-delay:.4s] [text-shadow:0_1px_8px_#000] short:text-base">{{ shot.level.profile.role }}</p>
        <p class="max-w-[46ch] animate-curtain text-balance font-title text-2xl leading-snug [animation-delay:.5s] [text-shadow:0_1px_8px_#000] max-sm:text-xl short:text-lg short:leading-tight">
          <q v-if="lie" class="struck">{{ lie }}</q>
          <template v-else-if="best && shot.level.accusation?.finale">You have found {{ caseStore.endings.length }} of 3 endings.</template>
          <template v-else-if="best">{{ shot.level.ending.question }}</template>
          <template v-else-if="unlocked">{{ shot.teaser }}</template>
          <template v-else-if="shot.who">Nobody has questioned {{ shot.who }} yet.</template>
          <template v-else>You are not ready to accuse anybody.</template>
        </p>
        <div class="mt-1 flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
          <button v-if="unlocked" type="button" class="btn px-6!" :class="{ 'btn-main': !best }" @click="start(shot.level)">{{ startLabel }}</button>
          <button v-else-if="caseStore.nextUp" type="button" class="btn" @click="show(nextIndex)">{{ firstLabel }}</button>
          <button v-if="shot.level.accusation?.finale && caseStore.canReplay" type="button" class="btn btn-main" @click="caseStore.startReplay()">What really happened</button>
          <span v-if="best" class="flex items-center gap-3"><StarRow :earned="earned" /> Best score {{ best }}</span>
        </div>
      </div>

      <nav aria-label="Choose a suspect">
        <ol class="flex justify-center gap-3 max-sm:gap-1.5 short:gap-1">
          <li v-for="(scene, i) in scenes" :key="scene.tab">
            <button type="button" class="photo group" :aria-current="shown === i" @click="show(i)">
              <span class="frame"><img :src="scene.thumb" alt="" :style="scene.who && faceAt(scene.who)" :class="[scene.who ? 'face' : 'size-full object-cover', { 'brightness-0': scene.hidden && scene.who, 'brightness-30': scene.hidden && !scene.who }]" /></span>
              {{ scene.tab }}
            </button>
          </li>
        </ol>
        <p v-if="story.unfinished" class="mt-1 text-frost [text-shadow:0_1px_8px_#000] short:mt-0 short:text-sm">More suspects are coming soon.</p>
      </nav>
    </div>

    <!-- Shutters: open on arrival, slam on the way out. -->
    <div class="pointer-events-none absolute inset-x-0 top-0 z-20 h-1/2 bg-black" :class="leaving ? 'animate-shut-top' : 'animate-open-top'" />
    <div class="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1/2 bg-black" :class="leaving ? 'animate-shut-bottom' : 'animate-open-bottom'" />
  </main>
</template>

<style scoped>
@reference '../style.css';

.pan { transition: transform 0.9s cubic-bezier(0.5, 0, 0.15, 1); }
.shade {
  background: radial-gradient(ellipse at 50% 32%, transparent 30%, #04070db3), linear-gradient(#080c12b3, transparent 16%, transparent 42%, #080c12d9 66%, #080c12 88%);
}

/* Placed by the face: --x and --y say where it goes, --tall is the height of the picture, and --apart is the space between people. */
.alone { --tall: min(122dvh, 225vw); --middle: 50vw; --apart: 31vw; --y: 27dvh; animation: lamp-people 0.3s step-end; }
.together { --tall: min(100dvh, 70vw); --middle: 50vw; --apart: 20vw; --y: 30dvh; animation: lamp-on 0.3s step-end; }
.figure {
  --size: 1;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  height: var(--tall);
  aspect-ratio: 2 / 3;
  transform-origin: calc(var(--across) * 100%) calc(var(--down) * 100%);
  transform: translate(calc(var(--middle) + var(--at) * var(--apart) - var(--tall) * var(--across) * 2 / 3), calc(var(--y) - var(--tall) * var(--down))) scale(var(--size));
  will-change: transform;
  transition: transform 0.9s cubic-bezier(0.5, 0, 0.15, 1), height 0.9s cubic-bezier(0.5, 0, 0.15, 1), visibility 0.9s;
  img { width: 100%; height: 100%; max-width: none; transform-origin: 50% 100%; animation: breathe 4.8s ease-in-out infinite; }
}
.aside {
  --size: 0.8;
  z-index: 0;
  cursor: pointer;
  /* Changes as the lamp flicks. Animating a blur is too slow. */
  img { filter: blur(6px) brightness(0.75); animation: none; }
}
@keyframes breathe { 50% { transform: scaleY(1.006); } }
.far { z-index: -1; }
.shadow img { filter: brightness(0) drop-shadow(0 0 3px #b5cfe2b3); }
.shadow.aside img { filter: brightness(0) blur(6px); }

/* Too crowded for anyone further away. */
@media (max-width: 639px), (orientation: landscape) and (max-height: 500px) { .far { visibility: hidden; } }
@media (max-width: 639px) {
  /* Two rows, as in a group photo, so nobody hides a face. */
  .together { --tall: min(78dvh, 150vw); --apart: 23vw; --y: 40dvh; }
  .alone { --apart: 39vw; }
  .aside { --size: 0.7; }
  .together .behind { --y: 19dvh; }
  .together .behind { z-index: 0; }
}
@media (orientation: landscape) and (max-height: 500px) {
  .shade { background: linear-gradient(90deg, transparent 22%, #080c12e6 58%), linear-gradient(#080c12b3, transparent 20%, transparent 75%, #080c12b3); }
  .alone { --tall: 150dvh; --middle: 23vw; --apart: 18vw; --y: 38dvh; }
  .together { --tall: 92dvh; --middle: 24vw; --apart: 12vw; --y: 45dvh; }
}

@media (prefers-reduced-motion: reduce) { .pan, .figure { transition: none; } }

/* The light is a hard switch, not a fade. */
.lit { animation: lamp-on 0.45s step-end; }
.dim { filter: brightness(0.25); }
@keyframes lamp-on { from { filter: brightness(0.25); } }
@keyframes lamp-people { from { filter: brightness(0.25); } }

.photo {
  @apply flex min-h-11 cursor-pointer whitespace-nowrap flex-col items-center gap-1 font-title text-base leading-none font-bold text-paper/80 max-sm:text-[13px] short:justify-center short:px-1;
  .frame { @apply block size-16 overflow-hidden rounded-[3px] border border-edge bg-[radial-gradient(#4e6070,#1b242c)] max-sm:size-13 short:hidden; transition: border-color 0.15s, box-shadow 0.15s; }
  .face { width: 250%; max-width: none; transform: translate(calc((0.18 - var(--across)) * 100%), calc((0.135 - var(--down)) * 70%)); }
  &:hover { @apply text-paper; .frame { @apply border-frost; } }
  &[aria-current='true'] { @apply text-frost underline decoration-1 underline-offset-4; .frame { @apply border-frost; box-shadow: 0 0 18px #b5cfe266; } }
}

/* A red line drawn through the lie, across however many lines it wraps to. */
.struck {
  background: linear-gradient(#e23b55, #e23b55) no-repeat 0 58% / 0 3px;
  animation: strike 0.9s 1.2s ease-in-out forwards;
}
@keyframes strike { to { background-size: 100% 3px; } }
</style>
