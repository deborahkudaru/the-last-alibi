<script setup lang="ts">
import { watch } from 'vue'
import { sfx } from '../audio/sound'

/** Covers a room while it loads. When it is ready, the door swings open and the player walks in. */
const props = defineProps<{ room: string; ready: boolean }>()
const emit = defineEmits<{ entered: [] }>()

watch(() => props.ready, (ready) => ready && sfx.creak())
</script>

<template>
  <div class="absolute inset-0 z-20 grid place-items-center overflow-hidden" role="status">
    <span class="sr-only">Opening {{ room }}</span>
    <!-- The wall is this doorway's shadow, so the room can be seen through the gap. -->
    <div class="doorway" :class="{ 'walk-in': ready }" aria-hidden="true" @animationend.self="emit('entered')">
      <div v-if="!ready" class="absolute inset-0 bg-night" />
      <svg viewBox="0 0 300 560" preserveAspectRatio="none" class="absolute inset-0 size-full" :class="{ swing: ready }">
        <defs>
          <linearGradient id="room-door"><stop stop-color="#1b3047" /><stop offset=".5" stop-color="#2f4d6c" /><stop offset="1" stop-color="#223a54" /></linearGradient>
        </defs>
        <path d="M0 0h300v553H0z" fill="url(#room-door)" />
        <path d="M34 122h232v170H34zM34 326h232v194H34z" fill="#1a2d43" stroke="#0a1420" stroke-width="5" />
        <path d="M34 122h232M34 326h232" stroke="#5f86ab" stroke-width="3" />
        <path d="M40 34h220v54H40z" fill="#060b13" stroke="#9bd0f5" stroke-width="3" />
        <text x="150" y="69" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="24" fill="#e8f1f9">{{ room }}</text>
        <path d="M262 296h22v64h-22z" fill="#8ba5b6" /><path d="M273 340v9" stroke="#060b13" stroke-width="6" stroke-linecap="round" />
        <path d="M225 306h48v11h-48q-6-5 0-11z" fill="#dbe8f3" class="handle" />
      </svg>
      <template v-if="!ready">
        <i class="light" /><i class="spill" />
      </template>
    </div>
  </div>
</template>

<style scoped>
.doorway {
  position: relative;
  height: min(78%, 36rem);
  aspect-ratio: 300 / 560;
  perspective: 1400px;
  box-shadow: 0 0 0 14px #0a121d, 0 0 0 18px #2c4660, 0 0 0 200vmax #0b1523;
}

/* The handle tries a few times, as if somebody is letting themselves in. */
.handle { transform-origin: 273px 311px; animation: turn 1.1s ease-in-out infinite; }
@keyframes turn { 0%, 30%, 100% { transform: none; } 45%, 70% { transform: rotate(-24deg); } }

.light {
  position: absolute; inset: auto 0 0; height: 1.3%;
  background: #d9eeff; box-shadow: 0 0 26px 5px #9bd0f5;
  animation: glow 1.1s ease-in-out infinite alternate;
}
.spill {
  position: absolute; top: 100%; left: -30%; width: 160%; height: 26%;
  background: linear-gradient(#9bd0f570, transparent);
  clip-path: polygon(19% 0, 81% 0, 100% 100%, 0 100%);
}
@keyframes glow { from { opacity: 0.55; } }

.swing { transform-origin: left; animation: swing-open 0.75s cubic-bezier(0.5, 0, 0.3, 1) both; }
@keyframes swing-open { to { transform: rotateY(-100deg); } }
.walk-in { animation: walk-in 0.75s 0.5s cubic-bezier(0.6, 0, 0.8, 0.6) both; }
@keyframes walk-in { to { transform: scale(7); } }
</style>
