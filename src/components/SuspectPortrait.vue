<script setup lang="ts">
import { paintedPerson } from '../art/painted'
import type { Figure, Mood } from '../levels/types'

defineProps<{ who: Figure; mood: Mood }>()
</script>

<template>
  <svg viewBox="0 0 400 460" role="img" class="overflow-visible" :aria-label="`${who}, looking ${mood}`">
    <g class="origin-bottom animate-breathe">
      <image :href="paintedPerson(who, mood)" x="-120" y="-4" width="667" height="1000" />
    </g>
  </svg>
</template>
