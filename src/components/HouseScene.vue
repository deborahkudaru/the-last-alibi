<script setup lang="ts">
import { computed } from 'vue'
import { paintedRoom } from '../art/painted'
import type { Story } from '../levels/types'

const props = defineProps<{
  outside: Story['outside']
  lights: boolean
  dawn?: boolean
  /** The light may change, so the other pictures wait on the page and the change is instant. */
  ready?: boolean
  readyDawn?: boolean
}>()
const mist = computed(() => props.outside.lit === 'smart-house' && !props.dawn)
const night = computed(() => props.outside.dark ?? props.outside.lit)
const now = computed(() => (props.dawn ? props.outside.dawn : props.lights ? props.outside.lit : night.value))
const pictures = computed(() => [...new Set([now.value, ...(props.ready ? [props.outside.lit, night.value] : []), ...(props.readyDawn ? [props.outside.dawn] : [])])])
</script>

<template>
  <div class="absolute inset-0 overflow-hidden bg-night" aria-hidden="true">
    <img v-for="id in pictures" :key="id" fetchpriority="high" :src="paintedRoom(id)" alt="" class="house absolute inset-0 size-full object-cover max-sm:object-[40%_50%]" :class="{ invisible: id !== now }" />
    <!-- Harmattan dust in the first story, and mist in the last one. -->
    <template v-if="outside.lit === 'house' || outside.lit === 'smart-house'">
      <div class="haze animate-drift" :class="{ mist }" />
      <div class="haze animate-drift [animation-direction:alternate-reverse] [animation-duration:26s]" :class="{ mist }" />
    </template>
  </div>
</template>

<style scoped>
/* A slow walk towards the door. */
.house { transform-origin: 52% 55%; animation: approach 40s ease-out both; }
@keyframes approach { to { transform: scale(1.12); } }
.haze {
  position: absolute;
  inset: 45% -30% 5%;
  background: radial-gradient(ellipse at 30% 50%, #c9b79a26, transparent 60%), radial-gradient(ellipse at 75% 60%, #c9b79a1f, transparent 55%);
}
.mist { background: radial-gradient(ellipse at 30% 40%, #a9c4dc33, transparent 60%), radial-gradient(ellipse at 75% 55%, #a9c4dc29, transparent 55%); }
</style>
