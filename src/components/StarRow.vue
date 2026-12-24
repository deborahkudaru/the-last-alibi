<script setup lang="ts">
defineProps<{ earned: number }>()
</script>

<template>
  <span class="flex gap-1" role="img" :aria-label="`${earned} of 3 stars`">
    <svg v-for="n in 3" :key="n" viewBox="0 0 24 24" class="size-6" :class="n <= earned ? 'fill-frost' : 'fill-night stroke-edge'"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.6l-6.4 3.7 1.6-7.1L1.8 9.4 9 8.6z" /></svg>
  </span>
</template>
