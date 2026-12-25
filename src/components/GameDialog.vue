<script setup lang="ts">
import { onMounted, useId, useTemplateRef } from 'vue'

withDefaults(defineProps<{ title: string; closeLabel?: string }>(), { closeLabel: 'Close' })
const emit = defineEmits<{ close: [] }>()

const dialog = useTemplateRef('dialog')
const titleId = useId()

// A native modal dialog traps focus and closes on Escape without extra code.
onMounted(() => {
  dialog.value?.showModal()
  // Focus lands on a button near the bottom, which would scroll long dialogs past their start.
  dialog.value?.scrollTo(0, 0)
})
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    class="m-auto max-h-[94dvh] w-[min(40rem,94vw)] animate-pop overflow-y-auto rounded-[3px] border border-frost/50 bg-panel p-6 shadow-[0_20px_70px_#000c] text-paper backdrop:bg-black/75 short:p-3"
    @close="emit('close')"
  >
    <h2 :id="titleId" class="font-display text-3xl text-frost short:text-2xl"><slot name="title">{{ title }}</slot></h2>
    <div class="mt-3 leading-relaxed"><slot /></div>
    <!-- Stays in view when the content is taller than the screen. -->
    <div class="sticky -bottom-6 -mb-6 bg-panel py-4 short:-bottom-3 short:-mb-3 short:py-2.5">
      <button type="button" class="btn btn-main" @click="dialog?.close()">{{ closeLabel }}</button>
    </div>
  </dialog>
</template>
