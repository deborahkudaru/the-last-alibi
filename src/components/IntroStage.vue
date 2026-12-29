<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { hush, sfx } from '../audio/sound'
import { settings } from '../settings'
import { useCaseStore } from '../stores/case'
import type { EvidenceId } from '../data/evidence'
import EvidenceCard from './EvidenceCard.vue'
import HouseScene from './HouseScene.vue'
import PaintedShot from './PaintedShot.vue'
import { useTypewriter } from './useTypewriter'

const caseStore = useCaseStore()
const { intro, search, accusation, closeUp, meanwhile } = caseStore.level
const { outside } = caseStore.story
// The epilogue plays the same way, but it starts with the lights on and leads to the results.
const epilogue = caseStore.stage === 'epilogue' ? (caseStore.finale?.epilogue ?? accusation?.epilogue) : undefined
/** What happens between the close-up and the last question. */
const between = caseStore.stage === 'meanwhile' ? meanwhile : undefined
const script = epilogue ?? between ?? intro.lines
const credits = accusation?.credits ?? caseStore.finale?.credits
const newEvidence = ref<EvidenceId | null>(null)
function leave() {
  // Nothing is lost by skipping.
  for (const { evidence } of between ?? []) if (evidence) caseStore.addEvidence(evidence)
  if (between) return caseStore.go('accusation')
  caseStore.go(!epilogue ? 'search' : closeUp.last ? 'closeUp' : credits ? 'credits' : 'results')
}
onBeforeUnmount(() => hush(false))
const backdrop = !epilogue && !between && intro.backdrop === 'room' ? search.painting.url : null

const index = ref(0)
const line = computed(() => script[index.value]!)
const lights = computed(() => script.slice(0, index.value + 1).filter((l) => l.lights !== undefined).at(-1)?.lights ?? (epilogue ?? between) !== undefined)
const dawn = computed(() => script.slice(0, index.value + 1).some((l) => l.dawn))
const blue = computed(() => script.slice(0, index.value + 1).some((l) => l.blue))
const waiting = script.some((l) => l.dawn)
const { shown, done, finish } = useTypewriter(() => line.value.text, () => !line.value.quiet && sfx.letter('You'))

function next() {
  if (!done.value) return finish()
  const { evidence } = line.value
  if (evidence && !caseStore.found.includes(evidence)) {
    caseStore.addEvidence(evidence)
    newEvidence.value = evidence
    return
  }
  goOn()
}

function closeCard() {
  newEvidence.value = null
  goOn()
}

function goOn() {
  if (index.value === script.length - 1) return leave()
  index.value++
  hush(line.value.quiet === true)
  if (line.value.ring) sfx.phones()
  if (line.value.lights) sfx.powerUp()
  if (line.value.lights === false) sfx.powerDown()
  if (line.value.scream) sfx.scream()
  if (line.value.shock) sfx.sting()
  if (line.value.bang) sfx.bang()
  if (line.value.onScreen) sfx.lamp()
}
</script>

<template>
  <main class="relative h-dvh overflow-hidden" :class="{ 'animate-shake': (line.shock || line.scream || line.bang) && settings.shake }">
    <h1 class="sr-only">{{ caseStore.level.title }}</h1>
    <img v-if="backdrop" :src="backdrop" alt="" class="absolute inset-0 size-full scale-105 object-cover blur-[3px] brightness-60" />
    <HouseScene v-else :outside="outside" :lights="lights && !dawn" :dawn="dawn" ready :ready-dawn="waiting" />
    <img v-if="line.view" :src="line.view.url" alt="" class="view absolute inset-0 size-full object-cover" :style="{ objectPosition: `${line.view.across} 50%` }" />
    <template v-if="line.guest">
      <PaintedShot :key="`${line.guest} ${line.mood} ${line.onScreen}`" :room="line.room ?? search.painting.talk" :suspect="line.guest" :mood="line.mood ?? 'calm'" :shot="line.onScreen ? 'close' : 'medium'" :speaking="line.guest" still :class="{ screen: line.onScreen }" />
      <div v-if="line.onScreen" class="lines absolute inset-0" />
      <div v-if="line.torch" class="torch absolute inset-0" />
    </template>
    <div v-if="blue" class="beacon absolute inset-0" />
    <!-- Fire, seen through mist. -->
    <div v-if="line.bang" class="blast absolute inset-0" />
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#080c12dd)]" :class="{ 'opacity-30': dawn }" />
    <button type="button" class="absolute inset-0 flex w-full cursor-pointer items-end justify-center p-6 focus-visible:-outline-offset-8 sm:p-14 short:p-6" @click="next">
      <span class="w-full max-w-3xl rounded-[3px] border border-frost/25 bg-night/88 p-5 text-left font-title text-2xl leading-snug max-sm:text-xl short:text-xl">
        <span aria-hidden="true" class="block min-h-[5.6em] sm:min-h-[2.8em]">{{ shown }}</span>
        <span class="sr-only" aria-live="polite">{{ line.text }}</span>
        <span class="mt-2 block font-sans text-sm text-frost">{{ done ? 'Tap to continue' : 'Tap to skip' }}</span>
      </span>
    </button>
    <button type="button" class="btn absolute top-3 left-3" @click="leave">{{ epilogue || between ? 'Skip' : 'Skip intro' }}</button>
    <EvidenceCard v-if="newEvidence" :id="newEvidence" :key="newEvidence" @close="closeCard" />
  </main>
</template>

<style scoped>
.view { animation: closer 14s ease-out both; }
@keyframes closer { to { transform: scale(1.05); } }
@media (prefers-reduced-motion: reduce) { .view { animation: none; } }

.blast { background: radial-gradient(ellipse at 45% 30%, #ffb765e6, #e4691fa6 38%, transparent 78%); mix-blend-mode: screen; animation: burn 3.2s ease-out both; }
@keyframes burn { 0% { opacity: 0; } 5% { opacity: 1; } to { opacity: 0.55; } }

/* One torch, in a hand that is not quite steady. */
.torch { background: radial-gradient(circle at 50% 30%, #ffdca326 0, #ffdca314 13dvh, #020409b3 34dvh, #020409f5 58dvh); animation: sway 5s ease-in-out infinite; scale: 1.15; }
@keyframes sway { 50% { translate: 1.2% -0.8%; } }
@media (prefers-reduced-motion: reduce) { .torch { animation: none; } }

/* Slowly on purpose. Fast flashing is unsafe for some players. */
.beacon { background: radial-gradient(ellipse at 22% 55%, #2f8dffcc, #1450c266 32%, transparent 62%); mix-blend-mode: screen; animation: turn 2.4s ease-in-out infinite alternate; }
@keyframes turn { from { opacity: 0.2; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .beacon { animation: none; opacity: 0.7; } }

/* A recording: everything in the blue of the screen, with its lines showing. */
.screen { filter: grayscale(0.85) sepia(0.5) hue-rotate(165deg) saturate(2.1) brightness(0.92); }
.lines { background: repeating-linear-gradient(#0000 0 2px, #050b1659 2px 4px); }
</style>
