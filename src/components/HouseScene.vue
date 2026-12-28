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
const night = computed(() => props.outside.dark ?? props.outside.lit)
const now = computed(() => (props.dawn ? props.outside.dawn : props.lights ? props.outside.lit : night.value))
const pictures = computed(() => [...new Set([now.value, ...(props.ready ? [props.outside.lit, night.value] : []), ...(props.readyDawn ? [props.outside.dawn] : [])])])
</script>

<template>
  <div class="absolute inset-0 overflow-hidden bg-night" aria-hidden="true">
    <img v-for="id in pictures" :key="id" fetchpriority="high" :src="paintedRoom(id)" alt="" class="house absolute inset-0 size-full object-cover max-sm:object-[40%_50%]" :class="{ invisible: id !== now }" />
    <!-- Harmattan dust. Only the first story has any. -->
    <template v-if="outside.lit === 'house'">
      <div class="haze animate-drift" />
      <div class="haze animate-drift [animation-direction:alternate-reverse] [animation-duration:26s]" />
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
</style>
