<script setup lang="ts">
import { paintedPerson } from '../art/painted'
import type { Character, Mood } from '../levels/types'

defineProps<{
  who: Character
  mood: Mood
  /** Shows their name on a board, as in a police photo. */
  board?: boolean
}>()
</script>

<template>
  <svg viewBox="0 0 400 460" role="img" class="overflow-visible" :aria-label="`${who}, looking ${mood}`">
    <g class="origin-bottom animate-breathe">
      <image :href="paintedPerson(who, mood)" x="-120" y="-4" width="667" height="1000" />
      <!-- Below the chin, so it can never cover the face. -->
      <g v-if="board" class="name-board">
        <path d="M34 362h332v92H34z" fill="#060b13" stroke="#e8f1f9" stroke-width="5" />
        <text x="200" y="427" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="50" fill="#e8f1f9">{{ who }}</text>
      </g>
    </g>
  </svg>
</template>
