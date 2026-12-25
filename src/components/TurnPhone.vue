<script setup lang="ts">
import { paintedRoom } from '../art/painted'
import { settings } from '../settings'
import { canTurn, turnSideways } from '../turn'
</script>

<template>
  <section role="dialog" class="fixed inset-0 z-40 overflow-hidden bg-night" aria-labelledby="turn-title">
    <img :src="paintedRoom('house-dark')" alt="" class="absolute inset-0 size-full object-cover object-[40%_50%]" />
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,#080c1233,#080c12e0_80%)]" />
    <div class="relative flex h-full flex-col items-center justify-center gap-5 p-6 text-center">
      <svg viewBox="0 0 120 120" class="size-44" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M22 44a42 42 0 0 1 24-24M46 20l-9-2M46 20l-3 8.5M98 76a42 42 0 0 1-24 24M74 100l9 2M74 100l3-8.5" stroke="#b5cfe2" stroke-width="2.5" opacity=".7" />
        <g class="phone">
          <rect x="42" y="26" width="36" height="68" rx="6" fill="#131a22" stroke="#ece9e1" stroke-width="3" />
          <rect x="47" y="33" width="26" height="54" rx="1.5" fill="#b5cfe2" />
        </g>
      </svg>
      <h2 id="turn-title" class="font-display text-4xl leading-tight [text-shadow:0_3px_18px_#000]">Turn your phone sideways</h2>
      <p class="max-w-[30ch] font-title text-xl text-balance">The rooms look best on a wide screen.</p>
      <button v-if="canTurn" type="button" class="btn btn-main px-6!" @click="turnSideways">Turn it for me</button>
      <p v-else class="max-w-[32ch] text-balance text-paper/85">If nothing happens, your phone's rotation lock is on. Switch it off and try again.</p>
      <button type="button" class="link" @click="settings.sideways = false">Keep it upright</button>
    </div>
  </section>
</template>

<style scoped>
.phone { transform-origin: 60px 60px; transform: rotate(90deg); animation: turn 2.8s cubic-bezier(0.6, 0, 0.2, 1) infinite; }
@keyframes turn {
  0%, 22% { transform: rotate(0); }
  55%, 100% { transform: rotate(90deg); }
}
</style>
