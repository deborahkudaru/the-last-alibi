<script setup lang="ts">
import { computed } from 'vue'
import { objectUrl } from '../art/painted'

const props = defineProps<{ id: string }>()
const url = computed(() => objectUrl(props.id))
</script>

<template>
  <img :src="url" alt="" class="border border-edge rounded-[3px] bg-[radial-gradient(circle,#46535f,#141a21)] p-2" />
</template>
