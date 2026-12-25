<script setup lang="ts">
import { computed } from 'vue'
import { MOODS, paintedPerson } from '../art/painted'
import type { Character, Mood } from '../levels/types'

const props = defineProps<{
  /** The room behind them, already out of focus. */
  room: string
  suspect: Character
  mood: Mood
  /** 'two' puts somebody else beside the suspect. */
  shot: 'wide' | 'medium' | 'close' | 'two'
  other?: Character
  otherMood?: Mood
  /** Who is in the light. Nobody, when the lamp is off. */
  speaking?: Character
}>()

/** Where each face is in its picture, across and down, so it can be put in the middle. */
const FACE: Record<Character, [number, number]> = { Joshua: [0.47, 0.16], Abigail: [0.52, 0.16], Emmanuel: [0.47, 0.16], Elizabeth: [0.54, 0.2] }
const faceAt = (who: Character) => ({ '--across': FACE[who][0], '--down': FACE[who][1] })

// Every pose stays on the page, so a change of mood is instant instead of waiting for a picture.
const poses = MOODS.map((mood) => ({ mood, url: paintedPerson(props.suspect, mood)! }))
const guest = computed(() => (props.shot === 'two' && props.other ? { who: props.other, url: paintedPerson(props.other, props.otherMood ?? 'calm')! } : undefined))
</script>

<template>
  <div class="absolute inset-0 overflow-hidden" :class="shot">
    <!-- The keys restart the slow push-in on every cut. -->
    <div :key="shot" class="push absolute inset-0">
      <img :src="room" alt="" class="room absolute inset-0 size-full object-cover object-[50%_22%]" />
      <div class="absolute inset-0 bg-night/25" />
      <div v-if="guest" class="figure guest" :style="faceAt(guest.who)" :class="{ unlit: speaking !== guest.who }">
        <img :src="guest.url" :alt="`${guest.who}, looking ${otherMood ?? 'calm'}`" />
      </div>
      <div class="figure" :style="faceAt(suspect)" :class="{ unlit: speaking !== suspect }">
        <div :key="mood" class="pose">
          <img v-for="pose in poses" :key="pose.mood" :src="pose.url" :alt="`${suspect}, looking ${mood}`" :class="{ invisible: pose.mood !== mood }" />
        </div>
      </div>
    </div>
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,transparent_35%,#04070dcc_100%)]" />
    <div class="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-night to-transparent" />
  </div>
</template>

<style scoped>
/* Everybody is placed by their face: --x and --y say where it goes, and --tall is the height of the picture. */
.wide { --tall: min(84dvh, 210vw); --y: 23dvh; }
.medium { --tall: min(128dvh, 240vw); --y: 29dvh; }
.close { --tall: min(215dvh, 380vw); --y: 33dvh; }
.two { --tall: min(112dvh, 175vw); --y: 27dvh; --x: 69vw; }

.figure {
  position: absolute;
  top: calc(var(--y) - var(--tall) * var(--down));
  left: calc(var(--x, 50vw) - var(--tall) * var(--across) * 2 / 3);
  height: var(--tall);
  aspect-ratio: 2 / 3;
  transform-origin: 50% 100%;
  animation: breathe 4.8s ease-in-out infinite;
  img { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; }
}
.guest { --x: 31vw; animation-delay: -2s; }
.unlit { filter: brightness(0.5); }

.room { transform-origin: 50% 25%; }
.medium .room { transform: scale(1.18); }
.close .room { transform: scale(1.5); }

.push { transform-origin: 50% 32%; animation: push 14s ease-out both; }
.pose { position: absolute; inset: 0; transform-origin: 50% 20%; animation: snap 0.22s ease-out; }
@keyframes push { from { transform: scale(1); } to { transform: scale(1.07); } }
@keyframes snap { from { transform: scale(1.035) translateY(-0.6%); } }
@keyframes breathe { 50% { transform: scaleY(1.006); } }

@media (orientation: landscape) and (max-height: 500px) {
  .medium { --y: 24dvh; }
  .wide { --tall: 105dvh; }
  .close { --tall: 175dvh; --y: 28dvh; }
}
</style>
