<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { paintedRoom } from '../art/painted'
import { allHere, loadAll, momentPictures } from '../art/warmUp'
import { sfx } from '../audio/sound'
import { EVIDENCE } from '../data/evidence'
import { REPLAY } from '../levels/replay'
import { settings } from '../settings'
import { useCaseStore } from '../stores/case'
import EvidenceArt from './EvidenceArt.vue'
import PaintedShot from './PaintedShot.vue'
import { useTypewriter } from './useTypewriter'

/** The whole night again, in order, with nobody lying. */
const caseStore = useCaseStore()
const index = ref(0)
const moment = computed(() => REPLAY[index.value]!)
const { shown, done, finish } = useTypewriter(() => moment.value.text, () => sfx.letter('You'))

/** The next pictures are not here yet. A second tap goes on without them. */
const waiting = ref(false)

onBeforeUnmount(() => { waiting.value = false })

async function next() {
  if (!done.value) return finish()
  const now = index.value
  if (now === REPLAY.length - 1) return caseStore.endReplay()
  const needed = momentPictures(REPLAY[now + 1]!)
  if (!waiting.value && !allHere(needed)) {
    waiting.value = true
    await loadAll(needed)
    if (!waiting.value || index.value !== now) return
  }
  waiting.value = false
  const wasDark = moment.value.dark
  index.value++
  if (moment.value.shock) sfx.sting()
  else if (moment.value.dark && !wasDark) sfx.powerDown()
  else if (wasDark && !moment.value.dark) sfx.powerUp()
  else sfx.lamp()
}
</script>

<template>
  <main class="relative h-dvh overflow-hidden" :class="{ 'animate-shake': moment.shock && settings.shake }">
    <h1 class="sr-only">What really happened</h1>
    <PaintedShot
      :key="index" :room="paintedRoom(`${moment.room}-talk`)!" :suspect="moment.who" :mood="moment.mood"
      :shot="moment.other ? 'two' : 'medium'" :other="moment.other" :speaking="moment.who" still
    />
    <div v-if="moment.dark" class="absolute inset-0 bg-[#050b16]/45" />

    <button type="button" class="absolute inset-0 flex w-full cursor-pointer items-end justify-center p-4 focus-visible:-outline-offset-8 short:p-2" @click="next">
      <span class="block w-full max-w-5xl rounded-[3px] border border-edge bg-night/92 p-4 text-left short:p-2.5">
        <!-- How far through the night this is. -->
        <span aria-hidden="true" class="flex gap-1">
          <span v-for="(_, i) in REPLAY" :key="i" class="h-1 flex-1 rounded-full" :class="i <= index ? 'bg-frost' : 'bg-edge/60'" />
        </span>
        <span class="mt-3 flex items-start gap-5 max-sm:gap-3 short:mt-1.5">
          <span class="min-w-0 flex-1">
            <span class="flex flex-wrap items-baseline gap-x-3">
              <span :key="index" class="animate-curtain font-display text-4xl leading-none text-frost [animation-delay:0s] max-sm:text-3xl short:text-2xl">{{ moment.time }}</span>
              <span v-if="moment.place" class="font-title text-lg font-bold short:text-base">{{ moment.place }}</span>
            </span>
            <span aria-hidden="true" class="mt-2 block min-h-[4.2em] font-title text-2xl leading-snug max-sm:min-h-[8.3em] max-sm:text-xl lg:min-h-[2.8em] short:mt-1 short:min-h-[2.8em] short:text-lg">{{ shown }}</span>
            <span class="sr-only" aria-live="polite">{{ moment.time }}. {{ moment.text }}</span>
          </span>
          <span class="w-28 shrink-0 text-center text-sm leading-tight text-paper/85 max-sm:w-20 short:w-24">
            <EvidenceArt :id="moment.clue" class="mx-auto size-24 max-sm:size-20 short:size-14" />
            <span class="mt-1 block">{{ EVIDENCE[moment.clue].name }}</span>
          </span>
        </span>
        <span class="mt-1 block text-sm text-paper/85 short:mt-0">{{ waiting ? 'Loading the next part' : done ? 'Tap to continue' : 'Tap to skip' }}</span>
      </span>
    </button>
    <button type="button" class="btn absolute top-3 left-3" @click="caseStore.endReplay()">Skip</button>
  </main>
</template>
