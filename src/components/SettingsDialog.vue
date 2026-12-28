<script setup lang="ts">
import { ref } from 'vue'
import { sfx, startAudio } from '../audio/sound'
import { settings, type TextSpeed } from '../settings'
import { useCaseStore } from '../stores/case'
import { isPhone, turnBack, turnSideways } from '../turn'
import GameDialog from './GameDialog.vue'

const emit = defineEmits<{ close: []; help: [] }>()
const caseStore = useCaseStore()
const confirming = ref(false)

const SPEEDS: { value: TextSpeed; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Fast' },
  { value: 'instant', label: 'Instant' },
]

function preview() {
  startAudio()
  sfx.found(2)
}

function leave() {
  caseStore.go('levels')
  emit('close')
}

function stories() {
  caseStore.leave()
  emit('close')
}

function restart() {
  caseStore.reset()
  emit('close')
}
</script>

<template>
  <GameDialog title="Settings" close-label="Done" @close="emit('close')">
    <div class="space-y-4 short:space-y-2">
      <label class="flex min-h-9 cursor-pointer items-center justify-between gap-4">
        Sound <input type="checkbox" :checked="!settings.muted" class="size-6 accent-frost" @change="settings.muted = !settings.muted" />
      </label>
      <label class="grid grid-cols-[1fr_1.4fr] items-center gap-4" :class="{ 'opacity-50': settings.muted }">
        Weather and music <input v-model.number="settings.ambience" type="range" min="0" max="100" step="5" :disabled="settings.muted" class="h-9 accent-frost" @change="startAudio()" />
      </label>
      <label class="grid grid-cols-[1fr_1.4fr] items-center gap-4" :class="{ 'opacity-50': settings.muted }">
        Sound effects <input v-model.number="settings.effects" type="range" min="0" max="100" step="5" :disabled="settings.muted" class="h-9 accent-frost" @change="preview" />
      </label>
      <fieldset class="grid grid-cols-[1fr_1.4fr] items-center gap-4">
        <legend class="float-left">Text speed</legend>
        <div class="flex">
          <label v-for="speed in SPEEDS" :key="speed.value" class="flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-[3px] border border-edge px-2 has-checked:border-frost has-checked:bg-frost has-checked:font-bold has-checked:text-night has-focus-visible:outline-3 has-focus-visible:outline-paper">
            <input v-model="settings.textSpeed" type="radio" name="text-speed" :value="speed.value" class="sr-only" />{{ speed.label }}
          </label>
        </div>
      </fieldset>
      <label class="flex min-h-9 cursor-pointer items-center justify-between gap-4">
        Screen shake <input v-model="settings.shake" type="checkbox" class="size-6 accent-frost" />
      </label>
      <label v-if="isPhone" class="flex min-h-9 cursor-pointer items-center justify-between gap-4">
        Play sideways <input v-model="settings.sideways" type="checkbox" class="size-6 accent-frost" @change="settings.sideways ? turnSideways() : turnBack()" />
      </label>
      <div class="flex flex-wrap items-center gap-3 border-t border-edge pt-4 short:pt-2">
        <template v-if="confirming">
          <p class="basis-full">This erases your evidence, scores, board and unlocked suspects in {{ caseStore.story.title }}. Start from the beginning?</p>
          <button type="button" class="btn" @click="restart">Yes, erase it</button>
          <button type="button" class="btn" @click="confirming = false">Keep playing</button>
        </template>
        <template v-else>
          <button type="button" class="btn" @click="emit('help')">How to play</button>
          <button v-if="!['title', 'levels', 'board'].includes(caseStore.stage)" type="button" class="btn" @click="leave">Back to the suspects</button>
          <button v-if="caseStore.stage !== 'title'" type="button" class="btn" @click="stories">Choose a story</button>
          <button v-if="caseStore.stage !== 'title'" type="button" class="btn" @click="confirming = true">Erase everything</button>
        </template>
      </div>
      <p class="text-sm opacity-70">Visits are counted without cookies or names.</p>
    </div>
  </GameDialog>
</template>
