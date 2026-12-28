<script setup lang="ts">
import { computed, ref } from 'vue'
import { sfx } from '../audio/sound'
import { settings } from '../settings'
import { useCaseStore } from '../stores/case'
import HouseScene from './HouseScene.vue'
import { useTypewriter } from './useTypewriter'

const caseStore = useCaseStore()
const { intro, search, accusation, closeUp } = caseStore.level
const { outside } = caseStore.story
// The epilogue plays the same way, but it starts with the lights on and leads to the results.
const epilogue = caseStore.stage === 'epilogue' ? (caseStore.finale?.epilogue ?? accusation?.epilogue) : undefined
const script = epilogue ?? intro.lines
const leave = () => caseStore.go(!epilogue ? 'search' : closeUp.last ? 'closeUp' : 'results')
const backdrop = !epilogue && intro.backdrop === 'room' ? search.painting.url : null

const index = ref(0)
const line = computed(() => script[index.value]!)
const lights = computed(() => script.slice(0, index.value + 1).filter((l) => l.lights !== undefined).at(-1)?.lights ?? epilogue !== undefined)
const dawn = computed(() => script.slice(0, index.value + 1).some((l) => l.dawn))
const waiting = script.some((l) => l.dawn)
const { shown, done, finish } = useTypewriter(() => line.value.text, () => sfx.letter('You'))

function next() {
  if (!done.value) return finish()
  if (index.value === script.length - 1) return leave()
  index.value++
  if (line.value.lights) sfx.powerUp()
  if (line.value.lights === false) sfx.powerDown()
  if (line.value.scream) sfx.scream()
  if (line.value.shock) sfx.sting()
}
</script>

<template>
  <main class="relative h-dvh overflow-hidden" :class="{ 'animate-shake': (line.shock || line.scream) && settings.shake }">
    <h1 class="sr-only">{{ caseStore.level.title }}</h1>
    <img v-if="backdrop" :src="backdrop" alt="" class="absolute inset-0 size-full scale-105 object-cover blur-[3px] brightness-60" />
    <HouseScene v-else :outside="outside" :lights="lights && !dawn" :dawn="dawn" ready :ready-dawn="waiting" />
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#080c12dd)]" :class="{ 'opacity-30': dawn }" />
    <button type="button" class="absolute inset-0 flex w-full cursor-pointer items-end justify-center p-6 focus-visible:-outline-offset-8 sm:p-14 short:p-6" @click="next">
      <span class="w-full max-w-3xl rounded-[3px] border border-frost/25 bg-night/88 p-5 text-left font-title text-2xl leading-snug max-sm:text-xl short:text-xl">
        <span aria-hidden="true" class="block min-h-[5.6em] sm:min-h-[2.8em]">{{ shown }}</span>
        <span class="sr-only" aria-live="polite">{{ line.text }}</span>
        <span class="mt-2 block font-sans text-sm text-frost">{{ done ? 'Tap to continue' : 'Tap to skip' }}</span>
      </span>
    </button>
    <button type="button" class="btn absolute top-3 left-3" @click="leave">{{ epilogue ? 'Skip' : 'Skip intro' }}</button>
  </main>
</template>
