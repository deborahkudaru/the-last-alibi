<script setup lang="ts">
import { computed } from 'vue'
import { objectSvg, svgUrl } from '../art/objects'

const props = defineProps<{ id: string }>()
const url = computed(() => svgUrl(objectSvg(props.id)))
</script>

<template>
  <img :src="url" alt="" class="border border-edge bg-[radial-gradient(circle,#3d506e,#181e2d)] p-2" />
</template>
