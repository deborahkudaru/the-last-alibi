<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { allHere, pagePictures, stopWarming, warmCovers, warmEnd, warmReplay, warmRoom, warmTalk } from './art/warmUp'
import AccusationStage from './components/AccusationStage.vue'
import BoardStage from './components/BoardStage.vue'
import CloseUpStage from './components/CloseUpStage.vue'
import CreditsStage from './components/CreditsStage.vue'
import EvidenceArt from './components/EvidenceArt.vue'
import GameDialog from './components/GameDialog.vue'
import HowToPlay from './components/HowToPlay.vue'
import InterrogationStage from './components/InterrogationStage.vue'
import IntroStage from './components/IntroStage.vue'
import LevelsStage from './components/LevelsStage.vue'
import LoadingPage from './components/LoadingPage.vue'
import ReplayStage from './components/ReplayStage.vue'
import ResultsStage from './components/ResultsStage.vue'
import SearchStage from './components/SearchStage.vue'
import SettingsDialog from './components/SettingsDialog.vue'
import TitleStage from './components/TitleStage.vue'
import TurnPhone from './components/TurnPhone.vue'
import { setWeather } from './audio/sound'
import { isEvidenceId } from './data/evidence'
import { useCaseStore } from './stores/case'
import { mustTurn } from './turn'

const caseStore = useCaseStore()
const panel = ref<'notebook' | 'settings' | 'help' | null>(null)
const askToTurn = computed(() => mustTurn.value && caseStore.stage !== 'title')

// A page opens when its pictures are here. If they already are, there is no loading screen at all.
const waitingFor = ref<string[]>([])
watch(() => [caseStore.stage, caseStore.level.id], () => {
  const pinned = caseStore.boardCards.filter(isEvidenceId)
  const level = caseStore.stage === 'levels' ? (caseStore.nextUp ?? caseStore.story.levels.at(-1)!) : caseStore.level
  const needed = pagePictures(caseStore.stage, level, pinned)
  waitingFor.value = allHere(needed) ? [] : needed
  stopWarming()
}, { immediate: true })

watch(() => caseStore.story.weather, setWeather, { immediate: true })

// Slow connections need a head start, so the next pictures come down while the player reads or searches.
watch([() => caseStore.stage, () => waitingFor.value.length], async ([stage, waiting]) => {
  if (waiting) return
  await nextTick()
  // The page being looked at goes first.
  await Promise.allSettled([...document.images].map((image) => image.decode()))
  // Somebody who has played before is the most likely to look at another story.
  if (stage === 'title' && caseStore.canContinue) await warmCovers()
  if (caseStore.stage !== stage || waitingFor.value.length) return
  if (caseStore.canReplay && ['levels', 'results', 'replay'].includes(stage)) await warmReplay(caseStore.story)
  else if (['title', 'levels', 'board', 'results'].includes(stage)) await warmRoom(caseStore.nextUp ?? caseStore.level, stage === 'title' && !caseStore.canContinue)
    .then(() => (stage === 'title' && caseStore.stage === 'title' ? warmCovers() : undefined))
  else if (stage === 'accusation') await warmEnd(caseStore.level)
  else if (stage === 'intro') await warmRoom(caseStore.level, true)
  else if (stage === 'search' || stage === 'closeUp') await warmTalk(caseStore.level)
}, { immediate: true })
</script>

<template>
  <LoadingPage v-if="waitingFor.length" :key="caseStore.stage" :stage="caseStore.stage" :pictures="waitingFor" @ready="waitingFor = []" />
  <TitleStage v-else-if="caseStore.stage === 'title'" @help="panel = 'help'" />
  <LevelsStage v-else-if="caseStore.stage === 'levels'" />
  <IntroStage v-else-if="['intro', 'meanwhile', 'epilogue'].includes(caseStore.stage)" />
  <SearchStage v-else-if="caseStore.stage === 'search'" :paused="panel !== null || askToTurn" />
  <CloseUpStage v-else-if="caseStore.stage === 'closeUp'" />
  <InterrogationStage v-else-if="caseStore.stage === 'interrogation'" />
  <AccusationStage v-else-if="caseStore.stage === 'accusation'" />
  <BoardStage v-else-if="caseStore.stage === 'board'" />
  <CreditsStage v-else-if="caseStore.stage === 'credits'" />
  <ReplayStage v-else-if="caseStore.stage === 'replay'" />
  <ResultsStage v-else />

  <!-- Nothing leads out of the credits. -->
  <div v-if="!waitingFor.length && caseStore.stage !== 'credits'" class="fixed top-3 right-3 z-30 flex gap-2 short:top-1.5 short:right-1.5">
    <button v-if="!['title', 'levels', 'board', 'replay'].includes(caseStore.stage)" type="button" class="btn rounded-full! px-4! text-base!" @click="panel = 'notebook'">
      Notebook ({{ caseStore.found.length }})
    </button>
    <button type="button" class="btn grid size-11 place-items-center rounded-full! p-0!" aria-label="Settings" title="Settings" @click="panel = 'settings'">
      <svg viewBox="0 0 24 24" class="size-5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>
    </button>
  </div>

  <TurnPhone v-if="askToTurn" />

  <SettingsDialog v-if="panel === 'settings'" @close="panel = panel === 'settings' ? null : panel" @help="panel = 'help'" />
  <HowToPlay v-if="panel === 'help'" @close="panel = null" />
  <GameDialog v-if="panel === 'notebook'" title="Notebook" @close="panel = null">
    <p v-if="caseStore.notebook.length === 0">No evidence yet.</p>
    <ul v-else class="space-y-3">
      <li v-for="item in caseStore.notebook" :key="item.id" class="flex items-center gap-4">
        <EvidenceArt :id="item.id" class="size-16 shrink-0" />
        <div><h3 class="font-title text-lg font-bold text-frost">{{ item.name }}</h3><p>{{ item.note }}</p></div>
      </li>
    </ul>
  </GameDialog>
</template>
