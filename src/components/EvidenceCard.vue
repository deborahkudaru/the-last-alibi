<script setup lang="ts">
import { onMounted } from 'vue'
import { sfx } from '../audio/sound'
import { EVIDENCE, type EvidenceId } from '../data/evidence'
import EvidenceArt from './EvidenceArt.vue'
import GameDialog from './GameDialog.vue'

defineProps<{ id: EvidenceId }>()
const emit = defineEmits<{ close: [] }>()
onMounted(() => sfx.evidence())
</script>

<template>
  <GameDialog :title="EVIDENCE[id].name" close-label="Add to notebook" @close="emit('close')">
    <template #title>
      <span class="block font-sans text-sm text-paper">New evidence</span>{{ EVIDENCE[id].name }}
    </template>
    <div class="flex items-center gap-5">
      <EvidenceArt :id="id" class="size-36 shrink-0 animate-pop max-sm:size-24 short:size-28" />
      <p class="text-lg short:text-base">{{ EVIDENCE[id].note }}</p>
    </div>
  </GameDialog>
</template>
