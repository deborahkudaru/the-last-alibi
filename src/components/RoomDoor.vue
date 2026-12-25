<script setup lang="ts">
import { watch } from 'vue'
import { sfx } from '../audio/sound'
import LoadingBar from './LoadingBar.vue'

/** Covers a room while it loads. When it is ready, the door swings open and the player walks in. */
const props = defineProps<{ room: string; ready: boolean; progress: number }>()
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
          <linearGradient id="room-door"><stop stop-color="#2a1711" /><stop offset=".45" stop-color="#4d2c1e" /><stop offset="1" stop-color="#321c14" /></linearGradient>
        </defs>
        <path d="M0 0h300v553H0z" fill="url(#room-door)" />
        <path d="M34 122h232v170H34zM34 326h232v194H34z" fill="#2b1811" stroke="#140a07" stroke-width="5" />
        <path d="M34 122h232M34 326h232" stroke="#7a4c34" stroke-width="3" />
        <path d="M40 34h220v54H40z" fill="#0c0f13" stroke="#a98a55" stroke-width="2" />
        <text x="150" y="69" text-anchor="middle" font-family="Alegreya, Georgia, serif" font-weight="bold" font-size="24" fill="#e8f1f9">{{ room }}</text>
        <path d="M262 296h22v64h-22z" fill="#8a6b3c" /><path d="M273 340v9" stroke="#080c12" stroke-width="6" stroke-linecap="round" />
        <path d="M225 306h48v11h-48q-6-5 0-11z" fill="#d3b377" class="handle" />
      </svg>
      <template v-if="!ready">
        <i class="light" /><i class="spill" />
      </template>
    </div>
    <LoadingBar v-if="!ready" :progress="progress" class="late absolute inset-x-0 bottom-[6dvh] px-5 short:inset-x-auto short:right-6 short:bottom-auto short:w-[30%] short:px-0 lg:inset-x-auto lg:right-[9%] lg:bottom-auto lg:w-[22%] lg:px-0" />
  </div>
</template>

<style scoped>
/* Not worth reading if the room is already here. */
.late { animation: late 1s step-end; }
@keyframes late { from { visibility: hidden; } }

.doorway {
  position: relative;
  height: min(78%, 36rem);
  aspect-ratio: 300 / 560;
  perspective: 1400px;
  box-shadow: 0 0 0 14px #1a0f0b, 0 0 0 17px #54382a, 0 0 0 200vmax #0d1116;
}

/* Room underneath for the loading bar. */
@media (orientation: portrait) {
  .doorway { height: min(60%, 36rem); margin-bottom: 22dvh; }
  .doorway .spill { height: 9%; }
}

/* The handle tries a few times, as if somebody is letting themselves in. */
.handle { transform-origin: 273px 311px; animation: turn 1.1s ease-in-out infinite; }
@keyframes turn { 0%, 30%, 100% { transform: none; } 45%, 70% { transform: rotate(-24deg); } }

.light {
  position: absolute; inset: auto 0 0; height: 1.3%;
  background: #e6eff5; box-shadow: 0 0 26px 5px #b5cfe2;
  animation: glow 1.1s ease-in-out infinite alternate;
}
.spill {
  position: absolute; top: 100%; left: -30%; width: 160%; height: 26%;
  background: linear-gradient(#b5cfe270, transparent);
  clip-path: polygon(19% 0, 81% 0, 100% 100%, 0 100%);
}
@keyframes glow { from { opacity: 0.55; } }

.swing { transform-origin: left; animation: swing-open 0.75s cubic-bezier(0.5, 0, 0.3, 1) both; }
@keyframes swing-open { to { transform: rotateY(-100deg); } }
.walk-in { animation: walk-in 0.75s 0.5s cubic-bezier(0.6, 0, 0.8, 0.6) both; }
@keyframes walk-in { to { transform: scale(7); } }
</style>
