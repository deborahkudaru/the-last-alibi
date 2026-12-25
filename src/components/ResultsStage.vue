<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { sfx } from '../audio/sound'
import { ENDING_STARS, stars } from '../game/searchRound'
import { nextLabel } from '../levels'
import { useCaseStore } from '../stores/case'

const caseStore = useCaseStore()
const { finale } = caseStore
const ending = finale ? { ...finale, headline: finale.title } : caseStore.level.ending
const earned = Math.min(stars(caseStore.total), finale ? ENDING_STARS[caseStore.endings.at(-1)!] : 3)
const shown = ref(0)

const timer = setInterval(() => {
  if (shown.value >= earned) return clearInterval(timer)
  sfx.star(shown.value++)
}, 550)
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <main class="relative grid h-dvh place-items-center overflow-y-auto bg-night p-6 short:p-3">
    <!-- The room that was just solved, with the lights low. -->
    <img :src="caseStore.level.search.painting.talk" alt="" class="fixed inset-0 size-full scale-105 object-cover blur-[3px] brightness-75" />
    <div class="fixed inset-0 bg-[radial-gradient(#080c12c4,#080c1299_50%,#080c12e6)]" />
    <div class="relative w-full max-w-2xl text-center max-sm:pt-12">
      <h1 class="animate-rise font-display text-5xl text-frost max-sm:text-4xl short:text-3xl">{{ ending.headline }}</h1>
      <div class="my-5 flex justify-center gap-3 short:my-2" role="img" :aria-label="`${earned} of 3 stars`">
        <svg v-for="n in 3" :key="`${n}-${n <= shown}`" viewBox="0 0 24 24" class="size-20 short:size-12" :class="n <= shown ? 'animate-pop fill-frost' : 'fill-night stroke-edge'"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.6l-6.4 3.7 1.6-7.1L1.8 9.4 9 8.6z" /></svg>
      </div>
      <dl class="mx-auto grid max-w-sm grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-left text-lg tabular-nums short:text-base">
        <dt>Searching the room</dt><dd class="text-right">{{ caseStore.scores.search }}</dd>
        <dt>{{ caseStore.level.accusation ? 'Proving the case' : 'Breaking the alibi' }}</dt><dd class="text-right">{{ caseStore.scores.interrogation }}</dd>
        <dt class="border-t border-edge pt-1 font-bold text-frost">Total</dt><dd class="border-t border-edge pt-1 text-right font-bold text-frost">{{ caseStore.total }}</dd>
      </dl>
      <p class="mt-6 font-title text-2xl leading-snug short:mt-2 short:text-lg">
        {{ ending.lead }} <span class="block text-frost">{{ ending.question }}</span>
      </p>
      <p v-if="finale" class="mt-3 font-bold text-frost short:mt-1">Endings found: {{ caseStore.endings.length }} of 3</p>
      <p v-else-if="caseStore.openDeductions.length > 0" class="mt-3 short:mt-1">Connections waiting on your board: {{ caseStore.openDeductions.length }}.</p>
      <div class="mt-6 flex flex-wrap justify-center gap-3 short:mt-3">
        <button v-if="caseStore.nextLevel" type="button" class="btn btn-main" @click="caseStore.play(caseStore.nextLevel)">{{ nextLabel(caseStore.nextLevel) }}</button>
        <button v-if="finale" type="button" class="btn btn-main" @click="caseStore.go('accusation')">Change your accusation</button>
        <button type="button" class="btn" :class="{ 'btn-main': !caseStore.nextLevel && !finale }" @click="caseStore.go('board')">Your board</button>
        <button type="button" class="btn" @click="caseStore.play(caseStore.level)">Play again</button>
      </div>
    </div>
  </main>
</template>
