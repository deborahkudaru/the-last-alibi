<script setup lang="ts">
import EvidenceArt from './EvidenceArt.vue'
import GameDialog from './GameDialog.vue'

const emit = defineEmits<{ close: [] }>()

const STEPS = [
  {
    art: 'reading-glasses',
    title: 'Search the scene',
    text: 'Find everything on the list by tapping it. Finds close together build a combo for more points. Tapping the wrong thing costs 50 points. If you are stuck, use Hint.',
  },
  {
    art: 'torch',
    title: 'If you cannot see',
    text: 'Lights fail and dust blows in. Move the mouse to see around it. On a phone, drag or tap where you want to look.',
  },
  {
    art: 'key-register',
    title: 'Read your evidence',
    text: 'Important finds go into your notebook. Read them properly, because small details expose lies.',
  },
  {
    art: 'speech-draft',
    title: 'Catch the lie',
    text: 'When you question someone, tap through their statements. Somewhere in them is a lie you can prove. Stop on it, choose "That is a lie", then show the evidence that proves it. Three wrong tries and they stop talking.',
  },
  {
    art: 'old-photo',
    title: 'Connect the dots',
    text: 'On your board, tap two things to tie a string between them. Red string is proven. A pale string is your theory, and some theories are only proven later.',
  },
]
</script>

<template>
  <GameDialog title="How to play" close-label="Got it" @close="emit('close')">
    <ol class="space-y-4 short:space-y-2">
      <li v-for="step in STEPS" :key="step.title" class="flex items-center gap-4">
        <EvidenceArt :id="step.art" class="size-16 shrink-0 short:size-12" />
        <div>
          <h3 class="font-title text-lg font-bold text-frost">{{ step.title }}</h3>
          <p class="leading-snug">{{ step.text }}</p>
        </div>
      </li>
    </ol>
    <p class="mt-4 text-sm text-paper/85">Keyboard: in a search, move with the arrow keys and press Enter to pick something up.</p>
  </GameDialog>
</template>
