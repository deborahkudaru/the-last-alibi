<script setup lang="ts">
import { startAudio } from '../audio/sound'
import { LEVELS } from '../levels'
import { useCaseStore } from '../stores/case'
import HouseScene from './HouseScene.vue'

const emit = defineEmits<{ help: [] }>()
const caseStore = useCaseStore()

function begin() {
  startAudio()
  caseStore.play(LEVELS[0]!)
}

function resume() {
  startAudio()
  caseStore.resume()
}

function openBoard() {
  startAudio()
  caseStore.go('board')
}

function choose() {
  startAudio()
  caseStore.go('levels')
}
</script>

<template>
  <main class="relative h-dvh overflow-hidden">
    <HouseScene lights />
    <!-- Night above for the title and below for the menu. The house stays clear between them. -->
    <div class="absolute inset-0 bg-[linear-gradient(#080c12d9,#080c1266_24%,transparent_40%,transparent_58%,#080c12b3_82%,#080c12eb)]" />
    <div class="relative flex h-full flex-col items-center justify-between px-5 pt-[6dvh] max-sm:pt-[9dvh] pb-[4dvh] text-center short:pt-3 short:pb-3">
      <div class="animate-rise">
        <h1 class="title font-display">The Last Alibi</h1>
        <p class="mt-1 font-display text-[clamp(1.15rem,2.4vw,1.7rem)] tracking-[.2em] text-frost [text-shadow:0_2px_10px_#000] short:mt-0 short:text-lg">A Night in Rayfield</p>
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
  </main>
</template>

<style scoped>
@reference '../style.css';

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

.link {
  @apply min-h-11 cursor-pointer font-title text-xl font-bold text-paper [text-shadow:0_1px_8px_#000] short:text-lg;
  text-decoration: underline transparent 1px;
  text-underline-offset: 0.35em;
  transition: color 0.15s, text-decoration-color 0.15s;
  &:hover, &:focus-visible { @apply text-white; text-decoration-color: currentColor; }
}
</style>
