<script setup lang="ts">
import { computed } from 'vue'
import type { Character, Mood } from '../levels/types'

const props = defineProps<{ who: Character; mood: Mood; /** Holds up a name board, as in a police photo. */ board?: boolean }>()

// How each mood moves the face.
const FACES: Record<Mood, { left: string; right: string; lid: number; look: [number, number]; mouth: string; open?: boolean }> = {
  calm: { left: 'M146 166q18-9 36-2', right: 'M218 164q18-7 36 2', lid: 5, look: [0, 0], mouth: 'M178 263q22 7 44 0' },
  nervous: { left: 'M146 168q16-14 36-13', right: 'M218 155q20-1 36 13', lid: 3, look: [6, 1], mouth: 'M180 266q10-7 20 0t20-2' },
  angry: { left: 'M144 157q20 2 40 17', right: 'M216 174q20-15 40-17', lid: 6, look: [0, 0], mouth: 'M176 262q24-13 48 0q-24 13-48 0z', open: true },
  shocked: { left: 'M144 151q18-13 38-6', right: 'M218 145q20-7 38 6', lid: -3, look: [0, 0], mouth: 'M188 256q12-10 24 0q5 24-12 25-17-1-12-25z', open: true },
  broken: { left: 'M146 172q16-17 36-18', right: 'M218 154q20 1 36 18', lid: 8, look: [-2, 5], mouth: 'M178 271q22-15 44 0' },
}
const face = computed(() => FACES[props.mood])
const SKIN: Record<Character, { base: string; shade: string; light: string }> = {
  Joshua: { base: '#7a4a2c', shade: '#542f1a', light: '#a56a40' },
  Abigail: { base: '#8d5836', shade: '#623820', light: '#b97a4c' },
  Elizabeth: { base: '#74472d', shade: '#4d2c1a', light: '#a3694a' },
  Emmanuel: { base: '#64402a', shade: '#432716', light: '#8c5c3c' },
}
const skin = computed(() => SKIN[props.who])
</script>

<template>
  <svg viewBox="0 0 400 460" role="img" :aria-label="`${who}, looking ${mood}`">
    <defs>
      <linearGradient :id="`skin-${who}`"><stop :stop-color="skin.shade" /><stop offset=".45" :stop-color="skin.base" /><stop offset="1" :stop-color="skin.light" /></linearGradient>
      <linearGradient id="hoodie"><stop stop-color="#2b3238" /><stop offset="1" stop-color="#6d7a82" /></linearGradient>
      <linearGradient id="blazer"><stop stop-color="#1c2c38" /><stop offset="1" stop-color="#3f6073" /></linearGradient>
      <linearGradient id="lace"><stop stop-color="#3b3f78" /><stop offset="1" stop-color="#8b93d6" /></linearGradient>
      <linearGradient id="gele"><stop stop-color="#4a55a0" /><stop offset=".55" stop-color="#8f9ee6" /><stop offset="1" stop-color="#c3cdfa" /></linearGradient>
      <linearGradient id="kaftan"><stop stop-color="#2d4f74" /><stop offset="1" stop-color="#6d9ac4" /></linearGradient>
      <clipPath id="eyes"><ellipse cx="164" cy="192" rx="17" ry="11" /><ellipse cx="236" cy="192" rx="17" ry="11" /></clipPath>
    </defs>
    <g class="origin-bottom animate-breathe">
      <template v-if="who === 'Abigail'">
        <path d="M104 190C84 60 316 60 296 190c4 60 14 110-4 150H112c-20-40-12-90-8-150z" fill="#17100d" />
        <path v-for="x in [108, 122, 278, 292]" :key="x" :d="`M${x} 200q${x < 200 ? -8 : 8} 80 0 160`" stroke="#33231b" stroke-width="10" stroke-dasharray="9 4" fill="none" />
      </template>
      <!-- Clothes -->
      <template v-if="who === 'Elizabeth'">
        <path d="M14 460c4-88 70-112 134-130h104c64 18 130 42 134 130z" fill="url(#lace)" />
        <path d="M146 330q54 62 108 0l12 6q-66 86-132 0z" fill="#c9d2f7" /><path d="M60 420q20-14 40 0t40 0 40 0 40 0 40 0 40 0 40 0" stroke="#c9d2f7" stroke-width="4" fill="none" opacity=".6" />
      </template>
      <template v-else-if="who === 'Joshua'">
        <path d="M10 460c4-90 70-116 128-134h124c58 18 124 44 128 134z" fill="url(#hoodie)" />
        <path d="M118 336q82 72 164 0l22 24q-104 92-208 0z" fill="#262c31" /><path d="M168 392v50M232 392v50" stroke="#d8d2c4" stroke-width="5" stroke-linecap="round" />
      </template>
      <template v-else-if="who === 'Emmanuel'">
        <path d="M-6 460c2-100 76-124 140-138h132c64 14 138 38 140 138z" fill="url(#kaftan)" />
        <path d="M156 322q44 34 88 0l10 22q-10 26-34 34v82h-40v-82q-24-8-34-34z" fill="#16283d" /><path d="M160 346q40 32 80 0M200 380v74" stroke="#a9cdea" stroke-width="4" stroke-dasharray="7 5" fill="none" />
      </template>
      <template v-else>
        <path d="M22 460c6-84 66-110 126-130h104c60 20 120 46 126 130z" fill="url(#blazer)" />
        <path d="M150 330l50 112 50-112z" fill="#eadfc8" /><path d="M148 328l-22 34 74 98zM252 328l22 34-74 98z" fill="#14202a" />
      </template>
      <!-- Head -->
      <path d="M162 280h76v52q-38 34-76 0z" :fill="skin.shade" />
      <path v-if="who === 'Joshua' || who === 'Emmanuel'" d="M120 188q-18-8-16 16t20 26zM280 188q18-8 16 16t-20 26z" :fill="skin.base" />
      <path d="M118 176c0-90 164-90 164 0 2 70-22 134-82 138-60-4-84-68-82-138z" :fill="`url(#skin-${who})`" />
      <!-- Hair -->
      <path v-if="who === 'Joshua'" d="M113 184C98 58 302 58 287 184c-5-34-14-52-26-60q-61-16-122 0c-12 8-21 26-26 60z" fill="#17100d" />
      <template v-else-if="who === 'Emmanuel'">
        <path d="M114 196q-2-40 10-60h152q12 20 10 60-8-30-20-44H134q-12 14-20 44z" fill="#5d6871" />
        <path d="M118 144C112 60 128 44 200 44s88 16 82 100q-82-24-164 0z" fill="#1b3552" /><path d="M118 144q82-24 164 0l-1-22q-80-22-162 0z" fill="#2f5a86" /><path d="M126 130l12-13 12 9 12-12 13 9 13-11 12 10 12-10 13 11 13-9 12 12 12-9 12 13" stroke="#c5def2" stroke-width="4" fill="none" />
        <path d="M122 226c4 54 34 90 78 90s74-36 78-90c-8 14-18 20-34 18q-44-14-88 0c-16 2-26-4-34-18z" fill="#59636c" /><path d="M160 254q40-22 80 0-4 34-40 36-36-2-40-36z" :fill="skin.base" />
        <path d="M140 218q14 8 30 4M230 222q16 4 30-4M150 146q50-8 100 0" :stroke="skin.shade" stroke-width="4" fill="none" />
      </template>
      <template v-else-if="who === 'Elizabeth'">
        <path d="M116 168C70 120 60 40 130 26 150-8 230-14 262 20c70 0 84 90 24 148-20-30-46-42-86-42s-64 12-84 42z" fill="url(#gele)" />
        <path d="M116 168q40-60 146-148M110 110q60-20 130-94M286 168Q260 90 150 14M300 96q-50-40-110-88M116 168c40-52 128-54 170 0" stroke="#363f80" stroke-width="5" fill="none" opacity=".7" />
        <path d="M142 222q14 7 26 3M232 225q14 4 26-3" :stroke="skin.shade" stroke-width="4" fill="none" /><path d="M116 226v18M284 226v18" stroke="#dfe7ff" stroke-width="4" /><circle cx="116" cy="250" r="8" fill="#dfe7ff" /><circle cx="284" cy="250" r="8" fill="#dfe7ff" />
      </template>
      <path v-else d="M113 186C100 60 300 60 287 186c-6-36-30-62-70-66q-52 4-78 26c-14 10-22 22-26 40z" fill="#17100d" />
      <!-- Eyes -->
      <g clip-path="url(#eyes)">
        <path d="M140 176h120v34H140z" fill="#f3eadb" />
        <g class="transition-transform duration-300" :style="{ transform: `translate(${face.look[0]}px, ${face.look[1]}px)` }">
          <circle cx="164" cy="193" r="8.5" fill="#2a160c" /><circle cx="236" cy="193" r="8.5" fill="#2a160c" /><circle cx="167" cy="190" r="2.6" fill="#fff" /><circle cx="239" cy="190" r="2.6" fill="#fff" />
        </g>
        <path d="M140 150h120v31H140z" :fill="skin.shade" class="transition-transform duration-300" :style="{ transform: `translateY(${face.lid}px)` }" />
      </g>
      <path d="M146 190q18-15 36 0M218 190q18-15 36 0" stroke="#1c0f08" stroke-width="4" fill="none" />
      <path :d="face.left" stroke="#17100d" stroke-width="9" stroke-linecap="round" fill="none" /><path :d="face.right" stroke="#17100d" stroke-width="9" stroke-linecap="round" fill="none" />
      <g v-if="who === 'Abigail'" fill="none" stroke="#c3d3e2" stroke-width="4"><rect x="138" y="174" width="52" height="38" rx="14" /><rect x="210" y="174" width="52" height="38" rx="14" /><path d="M190 190q10-6 20 0" /></g>
      <!-- Nose and mouth -->
      <path d="M194 200q-3 26-12 34 8 9 18 6 10 3 18-6-6-4-8-12" :stroke="skin.shade" stroke-width="5" fill="none" stroke-linecap="round" />
      <path :d="face.mouth" :fill="face.open ? '#3b120e' : 'none'" :stroke="who === 'Abigail' || who === 'Elizabeth' ? '#8f3344' : '#3f1d12'" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
      <!-- Light from the window, sweat and tears -->
      <path d="M282 176c2 70-22 134-82 138 40-18 58-70 56-132q-2-40-20-62 46 10 46 56z" fill="#8cc8ff" opacity=".28" />
      <path v-if="mood === 'nervous' || mood === 'shocked'" d="M268 132q9 14 0 19-9-5 0-19zM134 146q8 12 0 17-8-5 0-17z" fill="#bfe3ee" opacity=".85" class="animate-rise" />
      <path v-if="mood === 'broken'" d="M158 206q-4 30 2 46M242 206q4 26-2 42" stroke="#bfe3ee" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8" class="animate-rise" />
      <!-- Drawn below the chin, so it can never cover the face. -->
      <g v-if="board" class="name-board">
        <path d="M34 362h332v92H34z" fill="#060b13" /><path d="M34 362h332v92H34z" fill="none" stroke="#e8f1f9" stroke-width="5" />
        <text x="200" y="427" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="50" fill="#e8f1f9">{{ who }}</text>
        <g :fill="skin.base" :stroke="skin.shade" stroke-width="2"><rect v-for="n in 4" :key="n" x="20" :y="362 + n * 16" width="32" height="15" rx="7.5" /><rect v-for="n in 4" :key="-n" x="348" :y="362 + n * 16" width="32" height="15" rx="7.5" /></g>
      </g>
    </g>
  </svg>
</template>
