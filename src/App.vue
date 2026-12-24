<script setup lang="ts">
import { ref } from 'vue'
import AccusationStage from './components/AccusationStage.vue'
import BoardStage from './components/BoardStage.vue'
import CloseUpStage from './components/CloseUpStage.vue'
import EvidenceArt from './components/EvidenceArt.vue'
import GameDialog from './components/GameDialog.vue'
import HowToPlay from './components/HowToPlay.vue'
import InterrogationStage from './components/InterrogationStage.vue'
import IntroStage from './components/IntroStage.vue'
import LevelsStage from './components/LevelsStage.vue'
import ResultsStage from './components/ResultsStage.vue'
import SearchStage from './components/SearchStage.vue'
import SettingsDialog from './components/SettingsDialog.vue'
import TitleStage from './components/TitleStage.vue'
import { useCaseStore } from './stores/case'

const caseStore = useCaseStore()
const panel = ref<'notebook' | 'settings' | 'help' | null>(null)
</script>

<template>
  <TitleStage v-if="caseStore.stage === 'title'" @help="panel = 'help'" />
  <LevelsStage v-else-if="caseStore.stage === 'levels'" />
  <IntroStage v-else-if="['intro', 'epilogue'].includes(caseStore.stage)" />
  <SearchStage v-else-if="caseStore.stage === 'search'" :paused="panel !== null" />
  <CloseUpStage v-else-if="caseStore.stage === 'closeUp'" />
  <InterrogationStage v-else-if="caseStore.stage === 'interrogation'" />
  <AccusationStage v-else-if="caseStore.stage === 'accusation'" />
  <BoardStage v-else-if="caseStore.stage === 'board'" />
  <ResultsStage v-else />

  <div class="fixed top-3 right-3 z-30 flex gap-2 short:top-1.5 short:right-1.5">
    <button v-if="!['title', 'levels', 'board'].includes(caseStore.stage)" type="button" class="btn px-3! text-sm" @click="panel = 'notebook'">
      Notebook ({{ caseStore.found.length }})
    </button>
    <button type="button" class="btn px-3!" aria-label="Settings" @click="panel = 'settings'">
      <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="12" cy="12" r="6.5" /><circle cx="12" cy="12" r="2" /><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4M4.6 4.6l2.8 2.8M16.6 16.6l2.8 2.8M19.4 4.6l-2.8 2.8M7.4 16.6l-2.8 2.8" /></svg>
    </button>
  </div>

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
