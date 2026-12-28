<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { sfx } from '../audio/sound'
import { ENDING_STARS, stars } from '../game/searchRound'
import { nextLabel } from '../levels'
import type { Mood } from '../levels/types'
import { useCaseStore } from '../stores/case'
import HouseScene from './HouseScene.vue'
import PaintedShot from './PaintedShot.vue'
import { useTypewriter } from './useTypewriter'

/** The end of a chapter is one more moment in the same room, not a page of numbers. */
const caseStore = useCaseStore()
const { finale, level } = caseStore
const ending = finale ? { ...finale, headline: finale.title } : level.ending
const earned = Math.min(stars(caseStore.total), finale ? ENDING_STARS[caseStore.endings.at(-1)!] : 3)
const waiting = caseStore.openDeductions.length

// The person is still there, looking the way you left them. After an accusation it is the house again.
const suspect = level.interrogation?.suspect
const lastWords = level.interrogation?.rounds.at(-1)!.breakdown.filter((l) => l.who === suspect && l.mood && !l.when)
const mood: Mood = lastWords?.at(-1)?.mood ?? 'broken'
const epilogue = finale?.epilogue ?? level.accusation?.epilogue ?? []
const lights = epilogue.filter((l) => l.lights !== undefined).at(-1)?.lights ?? true
const dawn = epilogue.some((l) => l.dawn)

/** The lamp over them clicks off, and you are left with your thoughts. */
const lampOff = ref(!suspect)
const lampTimer = setTimeout(() => {
  if (lampOff.value) return
  lampOff.value = true
  sfx.lamp()
}, 700)

const thoughts = [ending.lead, ending.question].filter(Boolean)
const index = ref(0)
const { shown, done, finish } = useTypewriter(() => (lampOff.value ? (thoughts[index.value] ?? '') : ''), () => sfx.letter('You'))
const finished = computed(() => lampOff.value && done.value && index.value >= thoughts.length - 1)

function next() {
  if (!lampOff.value) return
  if (!done.value) return finish()
  if (index.value < thoughts.length - 1) index.value++
}

const lit = ref(0)
let starTimer: ReturnType<typeof setInterval> | undefined
watch(finished, (now) => {
  if (!now) return
  starTimer = setInterval(() => {
    if (lit.value >= earned) return clearInterval(starTimer)
    sfx.star(lit.value++)
  }, 350)
}, { immediate: true })
onBeforeUnmount(() => {
  clearTimeout(lampTimer)
  clearInterval(starTimer)
})
</script>

<template>
  <main class="relative h-dvh overflow-hidden">
    <PaintedShot v-if="suspect" :room="level.search.painting.talk" :suspect="suspect" :mood="mood" shot="medium" :speaking="lampOff ? undefined : suspect" />
    <HouseScene v-else :outside="caseStore.story.outside" :lights="lights && !dawn" :dawn="dawn" />
    <div v-if="lampOff" class="absolute inset-0" :class="dawn ? 'bg-night/15' : 'bg-night/20'" />
    <div v-if="!suspect" class="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-night via-night/60 to-transparent" />

    <section class="absolute inset-x-0 bottom-0 mx-auto w-full max-w-5xl p-4 short:p-2">
      <h1 v-if="lampOff" class="animate-curtain pb-4 text-center font-display text-6xl leading-none text-balance text-paper [text-shadow:0_3px_16px_#000,0_0_3px_#000] max-sm:text-[2.6rem] short:pb-2 short:text-3xl">{{ ending.headline }}</h1>
      <!-- In the same place as the words were a moment ago. -->
      <button type="button" class="block w-full cursor-pointer rounded-[3px] border border-edge bg-night/92 p-4 pt-3 text-left short:p-2.5" @click="next">
        <span class="font-title text-lg font-bold">You</span>
        <span aria-hidden="true" class="mt-1 block min-h-[2.8em] font-title text-2xl leading-snug max-sm:min-h-[4.2em] max-sm:text-xl short:text-lg">{{ shown }}</span>
        <span class="sr-only" aria-live="polite">{{ lampOff ? thoughts[index] : '' }}</span>
        <span class="mt-1 block min-h-[1.5em] text-sm text-paper/85">{{ finished || !lampOff ? '' : done ? 'Tap to continue' : 'Tap to skip' }}</span>
      </button>

      <!-- The space is kept, so nothing jumps when this arrives. -->
      <div class="mt-3 flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-1 short:mt-2" :class="{ invisible: !finished }">
        <p class="flex items-center gap-3 text-lg tabular-nums max-sm:w-full max-sm:justify-center">
          <span class="flex gap-1" role="img" :aria-label="`${earned} of 3 stars`">
            <svg v-for="n in 3" :key="`${n}-${n <= lit}`" viewBox="0 0 24 24" class="size-7" :class="n <= lit ? 'animate-pop fill-frost' : 'fill-night stroke-edge'"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.6l-6.4 3.7 1.6-7.1L1.8 9.4 9 8.6z" /></svg>
          </span>
          {{ caseStore.total }} points
          <span v-if="finale" class="text-frost">{{ caseStore.endings.length }} of 3 endings found</span>
        </p>
        <div class="flex flex-wrap items-center justify-end gap-x-6 gap-y-1 max-sm:w-full max-sm:justify-center">
          <button type="button" class="link" @click="caseStore.play(level)">Play again</button>
          <button type="button" class="link" @click="caseStore.go('board')">Your board<template v-if="waiting"> ({{ waiting }} to connect)</template></button>
          <button v-if="finale" type="button" :class="caseStore.canReplay ? 'link' : 'btn btn-main max-sm:order-first max-sm:w-full'" @click="caseStore.go('accusation')">Change your accusation</button>
          <button v-if="finale && caseStore.canReplay" type="button" class="btn btn-main max-sm:order-first max-sm:w-full" @click="caseStore.startReplay()">What really happened</button>
          <template v-if="!caseStore.nextLevel && caseStore.story.unfinished">
            <p class="text-frost short:hidden">The next suspect is coming soon.</p>
            <button type="button" class="btn btn-main max-sm:order-first max-sm:w-full" @click="caseStore.leave()">Choose a story</button>
          </template>
          <button v-if="!finale && caseStore.nextLevel" type="button" class="btn btn-main max-sm:order-first max-sm:w-full" @click="caseStore.play(caseStore.nextLevel)">{{ nextLabel(caseStore.nextLevel) }}</button>
        </div>
      </div>
    </section>
  </main>
</template>
