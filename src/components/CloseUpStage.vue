<script setup lang="ts">
import { ref } from 'vue'
import { paintedRoom } from '../art/painted'
import { useCaseStore } from '../stores/case'
import ComparePrintsStage from './ComparePrintsStage.vue'
import DigStage from './DigStage.vue'
import DustStage from './DustStage.vue'
import EvidenceCard from './EvidenceCard.vue'
import FootprintsStage from './FootprintsStage.vue'
import HousesStage from './HousesStage.vue'
import PhotoStage from './PhotoStage.vue'
import PowderStage from './PowderStage.vue'
import ReceiptsStage from './ReceiptsStage.vue'
import ThreeLettersStage from './ThreeLettersStage.vue'
import TornPageStage from './TornPageStage.vue'

const STAGES = { dust: DustStage, footprints: FootprintsStage, torn: TornPageStage, compare: ComparePrintsStage, rice: DigStage, letters: ThreeLettersStage, powder: PowderStage, ice: DigStage, note: TornPageStage, receipts: ReceiptsStage, photo: PhotoStage, houses: HousesStage }
const PICTURES = { dust: 'shelf', footprints: 'floor', torn: 'table', compare: 'table', rice: 'rice', letters: 'table', powder: 'powder', ice: 'ice', note: 'table', receipts: 'table', photo: 'photo', houses: 'table' }

const caseStore = useCaseStore()
const { closeUp: { kind, evidence, last }, accusation } = caseStore.level
const showCard = ref(false)

function done() {
  caseStore.addEvidence(evidence)
  showCard.value = true
}
</script>

<template>
  <!-- The same picture, out of focus, fills the rest of the screen. -->
  <div class="fixed inset-0 overflow-hidden bg-night" aria-hidden="true">
    <img :src="paintedRoom(`closeup-${PICTURES[kind]}`)" alt="" class="size-full scale-110 object-cover blur-xl brightness-[.32]" />
  </div>
  <component :is="STAGES[kind]" @done="done" />
  <EvidenceCard v-if="showCard" :id="evidence" @close="caseStore.go(last ? 'results' : accusation ? 'accusation' : 'interrogation')" />
</template>
