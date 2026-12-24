<script setup lang="ts">
import { ref } from 'vue'
import { useCaseStore } from '../stores/case'
import ComparePrintsStage from './ComparePrintsStage.vue'
import DustStage from './DustStage.vue'
import EvidenceCard from './EvidenceCard.vue'
import FootprintsStage from './FootprintsStage.vue'
import RiceStage from './RiceStage.vue'
import ThreeLettersStage from './ThreeLettersStage.vue'
import TornPageStage from './TornPageStage.vue'

const STAGES = { dust: DustStage, footprints: FootprintsStage, torn: TornPageStage, compare: ComparePrintsStage, rice: RiceStage, letters: ThreeLettersStage }

const caseStore = useCaseStore()
const { closeUp: { kind, evidence }, accusation } = caseStore.level
const showCard = ref(false)

function done() {
  caseStore.addEvidence(evidence)
  showCard.value = true
}
</script>

<template>
  <component :is="STAGES[kind]" @done="done" />
  <EvidenceCard v-if="showCard" :id="evidence" @close="caseStore.go(accusation ? 'accusation' : 'interrogation')" />
</template>
