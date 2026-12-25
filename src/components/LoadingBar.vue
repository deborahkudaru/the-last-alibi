<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

/** How far along something is, a tip to read, and the truth when the connection is slow. */
const props = defineProps<{ progress: number }>()

const TIPS = [
  'Small details expose lies. Read your evidence properly.',
  'Finds close together build a combo.',
  'Tapping the wrong thing costs 50 points.',
  'Stuck in a room? Use Hint.',
  'If the lights go out, look around slowly.',
  'Some things on the list are only described.',
  'Red string on your board is proven. Pale string is only a theory.',
  'Three wrong tries and a suspect stops talking.',
]
const SLOW = 6000
const NEXT_TIP = 6000

const tip = ref(Math.floor(Math.random() * TIPS.length))
const slow = ref(false)
const offline = ref(!navigator.onLine)
const percent = computed(() => Math.min(100, Math.round(props.progress * 100)))

const connection = () => (offline.value = !navigator.onLine)
window.addEventListener('online', connection)
window.addEventListener('offline', connection)
const slowTimer = setTimeout(() => (slow.value = true), SLOW)
const tipTimer = setInterval(() => (tip.value = (tip.value + 1) % TIPS.length), NEXT_TIP)
onBeforeUnmount(() => {
  window.removeEventListener('online', connection)
  window.removeEventListener('offline', connection)
  clearTimeout(slowTimer)
  clearInterval(tipTimer)
})
</script>

<template>
  <div class="flex flex-col items-center gap-2 text-center">
    <div class="flex w-full max-w-80 items-center gap-3">
      <div class="bar" role="progressbar" aria-label="Loading" :aria-valuenow="percent" aria-valuemin="0" aria-valuemax="100"><i :style="{ transform: `scaleX(${percent / 100})` }" /></div>
      <span class="w-[4ch] text-right font-title text-lg font-bold text-frost" aria-hidden="true">{{ percent }}%</span>
    </div>
    <p v-if="offline" class="text-frost" role="status">You are offline. Waiting for your connection.</p>
    <p v-else-if="slow" class="text-frost" role="status">Slow connection. Still loading.</p>
    <p class="max-w-[38ch] text-balance font-title text-lg leading-snug text-paper/90 short:text-base">{{ TIPS[tip] }}</p>
  </div>
</template>

<style scoped>
.bar {
  position: relative;
  flex: 1;
  height: 4px;
  overflow: hidden;
  background: #b5cfe22e;
  i { position: absolute; inset: 0; transform-origin: left; background: #b5cfe2; box-shadow: 0 0 14px #b5cfe2; transition: transform 0.4s ease-out; }
  /* Keeps moving between one picture and the next, so it never looks stuck. */
  &::after { content: ''; position: absolute; inset: 0; width: 35%; background: linear-gradient(90deg, transparent, #ffffffa6, transparent); animation: sweep 1.5s linear infinite; }
}
@keyframes sweep { from { transform: translateX(-100%); } to { transform: translateX(300%); } }
</style>
