<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { paintedRoom } from '../art/painted'
import { sfx, startAudio } from '../audio/sound'
import { STORIES } from '../levels'
import { useCaseStore } from '../stores/case'
import { turnSideways } from '../turn'
import HouseScene from './HouseScene.vue'

const emit = defineEmits<{ help: [] }>()
const caseStore = useCaseStore()

/** The first tap is also the moment the browser lets us play sound and turn the screen. */
function enter() {
  startAudio()
  void turnSideways()
}

function begin() {
  enter()
  caseStore.play(caseStore.story.levels[0]!)
}

function resume() {
  enter()
  caseStore.resume()
}

function openBoard() {
  enter()
  caseStore.go('board')
}

function choose() {
  enter()
  caseStore.go('levels')
}

/** The stories stand next to each other, and the view slides from one front page to the next. */
const at = computed(() => STORIES.indexOf(caseStore.story))
const before = computed(() => STORIES[at.value - 1])
const after = computed(() => STORIES[at.value + 1])
function slide(steps: number) {
  const story = STORIES[at.value + steps]
  if (!story) return
  startAudio()
  sfx.lamp()
  caseStore.openStory(story)
}

function onKey(event: KeyboardEvent) {
  if (document.querySelector('dialog[open]')) return
  if (event.key === 'ArrowLeft') slide(-1)
  if (event.key === 'ArrowRight') slide(1)
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

let swipeFrom = 0
function swipeEnd(event: PointerEvent) {
  const distance = event.clientX - swipeFrom
  if (event.pointerType !== 'mouse' && Math.abs(distance) > 50) slide(-Math.sign(distance))
}
</script>

<template>
  <main class="relative h-dvh touch-pan-y overflow-hidden bg-night" @pointerdown="swipeFrom = $event.clientX" @pointerup="swipeEnd">
    <div class="pan absolute inset-0 flex" :style="{ transform: `translateX(${at * -100}%)` }" aria-hidden="true">
      <div v-for="(story, i) in STORIES" :key="story.id" class="relative size-full shrink-0 overflow-hidden">
        <HouseScene v-if="story.cover === story.outside.lit" :outside="story.outside" lights />
        <img v-else :src="paintedRoom(story.cover)" :fetchpriority="i === at ? 'high' : 'low'" alt="" class="cover size-full object-cover" />
      </div>
    </div>
    <!-- Night above for the title and below for the menu. The house stays clear between them. -->
    <div class="absolute inset-0 bg-[linear-gradient(#080c12d9,#080c1266_24%,transparent_40%,transparent_58%,#080c12b3_82%,#080c12eb)]" />
    <div class="relative flex h-full flex-col items-center justify-between px-5 pt-[6dvh] max-sm:pt-[9dvh] pb-[4dvh] text-center short:pt-3 short:pb-3">
      <div :key="caseStore.story.id" class="animate-rise" aria-live="polite">
        <h1 class="title font-display">{{ caseStore.story.title }}</h1>
        <p class="mt-1 font-display text-[clamp(1.15rem,2.4vw,1.7rem)] tracking-[.2em] text-frost [text-shadow:0_2px_10px_#000] short:mt-0 short:text-lg">{{ caseStore.story.tagline }}</p>
      </div>
      <nav class="flex flex-col items-center gap-3 short:gap-1" aria-label="Main menu">
        <button type="button" class="btn px-10! py-2.5! font-display! text-2xl! font-normal! short:py-1.5! short:text-xl!" @click="caseStore.canContinue ? resume() : begin()">{{ caseStore.canContinue ? 'Continue' : 'Open the case' }}</button>
        <div class="flex flex-wrap justify-center gap-x-7 max-sm:gap-x-5">
          <template v-if="caseStore.canContinue">
            <button type="button" class="link" @click="choose">Suspects</button>
            <button type="button" class="link" @click="openBoard">Your board</button>
          </template>
          <button type="button" class="link" @click="emit('help')">How to play</button>
        </div>
        <p class="flex items-center gap-2 text-base text-paper/80 short:text-sm">
          <svg viewBox="0 0 24 24" class="size-4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" /></svg>
          Best with sound on
        </p>
      </nav>
    </div>
    <button v-if="before" type="button" class="side left-3 text-left" @click="slide(-1)">
      <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" /></svg>
      <span><small>Another story</small>{{ before.title }}</span>
    </button>
    <button v-if="after" type="button" class="side right-3 text-right" @click="slide(1)">
      <span><small>Another story</small>{{ after.title }}</span>
      <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2l8 8-8 8" /></svg>
    </button>
  </main>
</template>

<style scoped>
@reference '../style.css';

.pan { transition: transform 0.9s cubic-bezier(0.5, 0, 0.15, 1); }
/* Moved down a little, so the title never covers the face. */
.cover { transform-origin: 44% 0; animation: closer 40s ease-out both; }
@keyframes closer { from { transform: scale(1.16); } to { transform: scale(1.28); } }
@media (prefers-reduced-motion: reduce) { .pan { transition: none; } .cover { transform: scale(1.16); animation: none; } }

.side {
  @apply absolute top-[58%] flex min-h-11 cursor-pointer items-center gap-3 rounded-[3px] bg-night/70 px-3 py-1.5 font-title text-lg leading-tight font-bold text-paper hover:text-frost max-sm:top-[62%] max-sm:text-base short:top-1/2 short:text-base;
  small { @apply block font-sans text-sm font-medium text-frost short:text-xs; }
  svg { @apply h-5 w-3 shrink-0 fill-none stroke-current stroke-[2.5]; }
}

/* Lit from the right, where the moon is, with the haze settling on the feet of the letters. */
.title {
  font-size: min(17.5vw, 7.5rem);
  line-height: 0.95;
  letter-spacing: 0.02em;
  background: linear-gradient(255deg, #fbf8ef 10%, #cfd8dd 55%, #8d9ca8);
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 3px 14px #04070bd9);
  @apply sm:text-[min(9.2vw,7.5rem)] short:text-6xl;
}
</style>
