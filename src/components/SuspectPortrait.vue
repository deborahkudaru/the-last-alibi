<script setup lang="ts">
import { computed } from 'vue'
import { paintedPerson } from '../art/painted'
import type { Character, Mood } from '../levels/types'
import { useLivingFace } from './useLivingFace'

const props = withDefaults(
  defineProps<{
    who: Character
    mood: Mood
    /** Holds up a name board, as in a police photo. */
    board?: boolean
    /** Blinks, breathes and talks. Leave it off for a picture. */
    alive?: boolean
    /** The words said so far, which the lips follow. */
    speech?: string
    /** From 0, at ease, to 1, falling apart. */
    stress?: number
  }>(),
  { speech: '', stress: 0 },
)

const { face, body } = useLivingFace({ mood: () => props.mood, speech: () => props.speech, stress: () => props.stress, alive: () => props.alive })

/** Used for still pictures. A face that has to talk still needs the drawing. */
const painting = computed(() => (props.alive ? undefined : paintedPerson(props.who, props.mood)))

const woman = computed(() => props.who === 'Abigail' || props.who === 'Elizabeth')
const sweating = computed(() => props.mood === 'nervous' || props.mood === 'shocked' || props.stress > 0.45)
const head = computed(() => (props.alive ? `translate(0 ${body.nod - body.breath * 2.6}) rotate(${body.tilt} 200 320)` : undefined))

// The left eye. The right one is its mirror image.
const eye = computed(() => {
  const lash = 171 + face.lid * 37
  return {
    lash: `M146 194Q163 ${lash} 182 194`,
    lid: `M140 160H188V194H182Q163 ${lash} 146 194H140z`,
    crease: `M147 ${184 + face.lid * 4}Q163 ${lash - 13 + face.lid * 6} 182 ${186 + face.lid * 3}`,
  }
})
const brow = (side: 1 | -1) => {
  const x = (from: number) => 200 + side * from
  return `M${x(55)} ${167 + face.browOut}Q${x(37)} ${161 + face.browMid} ${x(17)} ${166 + face.browIn}`
}

const mouth = computed(() => {
  const left = 200 - face.wide
  const right = 200 + face.wide
  const corner = 264 - face.corner
  const top = 263 - face.open * 0.25
  const bottom = 263 + face.open * 0.85
  // A curve's control point sits twice as far out as the curve itself.
  const through = (y: number) => 2 * y - corner
  return {
    upper: `M${left} ${corner}Q${200 - face.wide * 0.45} ${top - 10} 200 ${top - 6}Q${200 + face.wide * 0.45} ${top - 10} ${right} ${corner}Q200 ${through(top)} ${left} ${corner}z`,
    inside: `M${left} ${corner}Q200 ${through(top)} ${right} ${corner}Q200 ${through(bottom)} ${left} ${corner}z`,
    teeth: `M${left + 5} ${corner}Q200 ${through(top)} ${right - 5} ${corner}Q200 ${through(top + Math.min(5, face.open * 0.4))} ${left + 5} ${corner}z`,
    lower: `M${left} ${corner}Q200 ${through(bottom)} ${right} ${corner}Q200 ${through(bottom + 9)} ${left} ${corner}z`,
    line: `M${left - 2} ${corner}Q200 ${through(top)} ${right + 2} ${corner}`,
  }
})
const LIPS: Record<Character, [string, string]> = {
  Joshua: ['#5b3021', '#7c4736'],
  Emmanuel: ['#4c2a1d', '#6b4030'],
  Elizabeth: ['#7a2b3d', '#a34457'],
  Abigail: ['#833043', '#ab4c5c'],
}

/** A drop that has run part of the way down. */
const drop = (run: number, length: number) => ({ transform: `translate(0 ${run * length})`, opacity: Math.sin(Math.min(run * 1.15, 1) * Math.PI) * 0.9 })
const SKIN: Record<Character, { base: string; shade: string; light: string }> = {
  Joshua: { base: '#7a4a2c', shade: '#542f1a', light: '#a56a40' },
  Abigail: { base: '#8d5836', shade: '#623820', light: '#b97a4c' },
  Elizabeth: { base: '#74472d', shade: '#4d2c1a', light: '#a3694a' },
  Emmanuel: { base: '#64402a', shade: '#432716', light: '#8c5c3c' },
}
const skin = computed(() => SKIN[props.who])
</script>

<template>
  <svg viewBox="0 0 400 460" role="img" class="overflow-visible" :aria-label="`${who}, looking ${mood}`">
    <defs>
      <linearGradient :id="`skin-${who}`"><stop :stop-color="skin.shade" /><stop offset=".45" :stop-color="skin.base" /><stop offset="1" :stop-color="skin.light" /></linearGradient>
      <linearGradient id="hoodie"><stop stop-color="#2b3238" /><stop offset="1" stop-color="#6d7a82" /></linearGradient>
      <linearGradient id="blazer"><stop stop-color="#1c2c38" /><stop offset="1" stop-color="#3f6073" /></linearGradient>
      <linearGradient id="lace"><stop stop-color="#3b3f78" /><stop offset="1" stop-color="#8b93d6" /></linearGradient>
      <linearGradient id="gele"><stop stop-color="#4a55a0" /><stop offset=".55" stop-color="#8f9ee6" /><stop offset="1" stop-color="#c3cdfa" /></linearGradient>
      <linearGradient id="kaftan"><stop stop-color="#2d4f74" /><stop offset="1" stop-color="#6d9ac4" /></linearGradient>
      <clipPath id="eye"><path d="M146 194Q163 165 182 194Q164 211 146 194z" /></clipPath>
      <clipPath id="face"><path d="M118 176c0-90 164-90 164 0 2 70-22 134-82 138-60-4-84-68-82-138z" /></clipPath>
      <radialGradient id="iris"><stop offset=".35" stop-color="#120804" /><stop offset=".5" stop-color="#5a3015" /><stop offset=".85" stop-color="#38190a" /><stop offset="1" stop-color="#1c0c05" /></radialGradient>
      <linearGradient id="white" x2="0" y2="1"><stop stop-color="#8f8a88" /><stop offset=".45" stop-color="#ece4d8" /><stop offset="1" stop-color="#d9cfc2" /></linearGradient>
      <radialGradient id="soft-dark"><stop stop-color="#1a0c06" stop-opacity=".62" /><stop offset="1" stop-color="#1a0c06" stop-opacity="0" /></radialGradient>
      <radialGradient id="soft-light"><stop stop-color="#ffd9b0" stop-opacity=".42" /><stop offset="1" stop-color="#ffd9b0" stop-opacity="0" /></radialGradient>
      <linearGradient id="far-side"><stop stop-color="#0a0a16" stop-opacity=".75" /><stop offset=".55" stop-color="#0a0a16" stop-opacity="0" /></linearGradient>
      <linearGradient id="near-side"><stop offset=".6" stop-color="#9fd0ff" stop-opacity="0" /><stop offset="1" stop-color="#9fd0ff" stop-opacity=".6" /></linearGradient>
      <linearGradient id="chin-shade" x2="0" y2="1"><stop stop-color="#0c0503" stop-opacity=".75" /><stop offset="1" stop-color="#0c0503" stop-opacity="0" /></linearGradient>
    </defs>
    <g class="origin-bottom" :class="{ 'animate-breathe': !alive }">
      <template v-if="painting">
        <clipPath id="bust"><path d="M-200-60h800v520h-800z" /></clipPath>
        <g clip-path="url(#bust)"><image :href="painting" x="-120" y="-4" width="667" height="1000" /></g>
      </template>
      <template v-else>
      <g v-if="who === 'Abigail'" :transform="head">
        <path d="M104 190C84 60 316 60 296 190c4 60 14 110-4 150H112c-20-40-12-90-8-150z" fill="#17100d" />
        <path v-for="x in [108, 122, 278, 292]" :key="x" :d="`M${x} 200q${x < 200 ? -8 : 8} 80 0 160`" stroke="#33231b" stroke-width="10" stroke-dasharray="9 4" fill="none" />
      </g>
      <!-- Clothes -->
      <g :transform="alive ? `translate(${-body.breath * 1.2} ${-body.breath * 3.4}) scale(${1 + body.breath * 0.006} 1)` : undefined">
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
      <!-- Neck -->
      <path d="M160 276h80v56q-40 36-80 0z" :fill="skin.shade" /><path d="M160 290q40 34 80 0v30q-40 26-80 0z" fill="url(#chin-shade)" />
      <path v-if="!woman" :transform="`translate(0 ${-body.swallow * 9})`" d="M193 326q7 9 14 0" stroke="#000" stroke-opacity=".35" stroke-width="5" stroke-linecap="round" fill="none" />
      </g>
      <!-- Head -->
      <g :transform="head">
      <path v-if="who === 'Joshua' || who === 'Emmanuel'" d="M120 188q-18-8-16 16t20 26zM280 188q18-8 16 16t-20 26z" :fill="skin.base" />
      <path v-if="who === 'Joshua'" d="M114 184C102 66 298 66 286 184l-14 6H128z" fill="#17100d" />
      <path d="M118 176c0-90 164-90 164 0 2 70-22 134-82 138-60-4-84-68-82-138z" :fill="`url(#skin-${who})`" />
      <!-- The planes of the face -->
      <g clip-path="url(#face)">
        <g :opacity="who === 'Emmanuel' ? 0.6 : 1"><ellipse cx="164" cy="186" rx="34" ry="24" fill="url(#soft-dark)" /><ellipse cx="236" cy="186" rx="34" ry="24" fill="url(#soft-dark)" /></g>
        <ellipse cx="200" cy="140" rx="54" ry="26" fill="url(#soft-light)" /><ellipse cx="158" cy="228" rx="26" ry="17" fill="url(#soft-light)" /><ellipse cx="246" cy="226" rx="26" ry="17" fill="url(#soft-light)" />
        <path d="M118 214q14 50 48 78M282 214q-14 50-48 78" stroke="url(#soft-dark)" stroke-width="22" fill="none" />
        <ellipse cx="200" :cy="288 + face.open * 0.7" rx="26" ry="8" fill="url(#soft-dark)" /><ellipse cx="200" :cy="302 + face.open * 0.5" rx="20" ry="9" fill="url(#soft-light)" />
        <path v-if="who === 'Joshua'" d="M126 236c12 52 38 78 74 78s62-26 74-78c-10 22-30 26-44 14q-30-10-60 0c-14 12-34 8-44-14z" fill="#160d09" opacity=".3" />
        <rect x="110" y="90" width="180" height="230" fill="url(#far-side)" :opacity="(0.62 + body.lamp * 0.3) * (who === 'Emmanuel' ? 0.5 : 1)" /><rect x="110" y="90" width="180" height="230" fill="url(#near-side)" :opacity="0.62 - body.lamp * 0.25" />
      </g>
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
      <g v-for="side in [1, -1]" :key="side" :transform="side === 1 ? undefined : 'translate(400 0) scale(-1 1)'">
        <g clip-path="url(#eye)">
          <path d="M140 160h48v56h-48z" fill="url(#white)" />
          <g :transform="`translate(${face.lookX * side} ${face.lookY})`">
            <circle cx="164" cy="191" r="10" fill="url(#iris)" /><circle :cx="164 + 3.4 * side" cy="187" r="2.9" fill="#fff" /><circle :cx="164 - 3.6 * side" cy="195" r="1.4" fill="#fff" opacity=".6" />
          </g>
          <path :d="eye.lid" :fill="skin.shade" />
        </g>
        <path :d="eye.crease" stroke="#120804" stroke-opacity=".45" stroke-width="2.5" fill="none" stroke-linecap="round" />
        <path :d="eye.lash" stroke="#120804" :stroke-width="woman ? 5 : 4" fill="none" stroke-linecap="round" />
        <path v-if="woman" d="M147 193l-7-5M150 190l-6-6" stroke="#120804" stroke-width="3" stroke-linecap="round" />
        <path d="M150 208q14 7 28 1" stroke="#120804" stroke-opacity=".3" stroke-width="3" fill="none" stroke-linecap="round" />
      </g>
      <path v-for="side in [1, -1] as const" :key="side" :d="brow(side)" :stroke="who === 'Emmanuel' ? '#3c4247' : '#17100d'" :stroke-width="woman ? 7 : 10" stroke-linecap="round" fill="none" />
      <g v-if="who === 'Abigail'" fill="none" stroke="#c3d3e2" stroke-width="4"><rect x="138" y="174" width="52" height="38" rx="14" /><rect x="210" y="174" width="52" height="38" rx="14" /><path d="M190 190q10-6 20 0" /></g>
      <!-- Nose and mouth -->
      <path d="M192 196q-2 24-9 34M208 196q2 24 9 34" stroke="#120804" stroke-opacity=".16" stroke-width="7" stroke-linecap="round" fill="none" />
      <path d="M200 186v36" stroke="#ffd9b0" stroke-opacity=".2" stroke-width="9" stroke-linecap="round" /><circle cx="201" cy="226" r="7" fill="#ffd9b0" opacity=".2" />
      <path d="M181 232q3-7 9-3 10 8 20 0 6-4 9 3" stroke="#120804" stroke-opacity=".6" stroke-width="4.5" stroke-linecap="round" fill="none" />
      <path :d="mouth.lower" :fill="LIPS[who][1]" /><path :d="mouth.upper" :fill="LIPS[who][0]" />
      <template v-if="face.open > 0.6"><path :d="mouth.inside" fill="#1d0806" /><path :d="mouth.teeth" fill="#ddd4c6" :opacity="face.teeth" /></template>
      <path v-else :d="mouth.line" stroke="#1d0806" stroke-width="3" stroke-linecap="round" fill="none" />
      <!-- Sweat and tears -->
      <template v-if="sweating"><path v-for="(d, i) in ['M271 128q8 13 0 18-8-5 0-18z', 'M131 146q7 12 0 17-7-5 0-17z']" :key="i" :d="d" fill="#cfeaf7" v-bind="drop(body.sweat[i]!, 62)" /></template>
      <template v-if="mood === 'broken'"><path d="M160 212q-3 26 1 40M240 212q3 24-1 38" stroke="#cfeaf7" stroke-width="4" stroke-linecap="round" fill="none" opacity=".4" /><path v-for="(d, i) in ['M160 206q7 12 0 17-7-5 0-17z', 'M240 206q7 12 0 17-7-5 0-17z']" :key="i" :d="d" fill="#e4f4fc" v-bind="drop(body.sweat[i]!, 54)" /></template>
      </g>
      </template>
      <!-- Drawn below the chin, so it can never cover the face. -->
      <g v-if="board" class="name-board">
        <path d="M34 362h332v92H34z" fill="#060b13" /><path d="M34 362h332v92H34z" fill="none" stroke="#e8f1f9" stroke-width="5" />
        <text x="200" y="427" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="50" fill="#e8f1f9">{{ who }}</text>
        <g v-if="!painting" :fill="skin.base" :stroke="skin.shade" stroke-width="2"><rect v-for="n in 4" :key="n" x="20" :y="362 + n * 16" width="32" height="15" rx="7.5" /><rect v-for="n in 4" :key="-n" x="348" :y="362 + n * 16" width="32" height="15" rx="7.5" /></g>
      </g>
    </g>
  </svg>
</template>
