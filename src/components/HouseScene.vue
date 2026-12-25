<script setup lang="ts">
import { computed } from 'vue'
import { paintedRoom } from '../art/painted'

const props = defineProps<{
  lights: boolean
  dawn?: boolean
  /** The light is about to change, so these pictures wait on the page and the change is instant. */
  waiting?: string[]
}>()
const now = computed(() => (props.dawn ? 'house-dawn' : props.lights ? 'house' : 'house-dark'))
const pictures = computed(() => [...new Set([now.value, ...(props.waiting ?? [])])])
</script>

<template>
  <div class="absolute inset-0 overflow-hidden bg-night" aria-hidden="true">
    <img v-for="id in pictures" :key="id" fetchpriority="high" :src="paintedRoom(id)" alt="" class="house absolute inset-0 size-full object-cover max-sm:object-[40%_50%]" :class="{ invisible: id !== now }" />
    <div class="haze animate-drift" />
    <div class="haze animate-drift [animation-direction:alternate-reverse] [animation-duration:26s]" />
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
