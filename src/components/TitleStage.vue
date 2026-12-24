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
    <HouseScene :lights="false" />
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#060b13dd)]" />
    <div class="relative flex h-full flex-col items-center gap-6 px-6 pt-[17dvh] text-center short:gap-3">
      <div class="animate-rise">
        <h1 class="font-title text-6xl font-bold text-paper drop-shadow-[0_4px_0_#060b13] max-sm:text-5xl short:text-5xl">The Last Alibi</h1>
        <p class="mt-2 font-title text-2xl text-frost drop-shadow-[0_2px_0_#060b13] short:text-xl">A Night in Rayfield</p>
      </div>
      <div class="flex flex-wrap justify-center gap-3">
        <template v-if="caseStore.canContinue">
          <button type="button" class="btn btn-main" @click="resume">Continue</button>
          <button type="button" class="btn" @click="choose">Suspects</button>
          <button type="button" class="btn" @click="openBoard">Your board</button>
        </template>
        <button v-else type="button" class="btn btn-main" @click="begin">Open the case</button>
        <button type="button" class="btn" @click="emit('help')">How to play</button>
      </div>
      <p class="text-paper/90">Best with sound on.</p>
    </div>
  </main>
</template>
