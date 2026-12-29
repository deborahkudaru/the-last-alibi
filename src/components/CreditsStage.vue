<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { hasFace, paintedPerson, paintedRoom, faceAt } from '../art/painted'
import { hush, playCredits, sfx } from '../audio/sound'
import { stars } from '../game/searchRound'
import type { Line, Mood, Suspect } from '../levels/types'
import { settings } from '../settings'
import { useCaseStore } from '../stores/case'
import PaintedShot from './PaintedShot.vue'
import { useTypewriter } from './useTypewriter'

/** The case is closed, and the names roll. If they are cut off, no button leads out of here before the last card. */
const caseStore = useCaseStore()
const { story, level } = caseStore
const { rooms, names, cut: power } = (level.accusation!.credits ?? caseStore.finale?.credits)!
const { reached = '', dark, after = [], card } = power ?? {}
const earned = stars(caseStore.total)

const CLOSED = 3000 // milliseconds
/** Time to read every name, if nothing happens to the light. */
const ROLL = power ? 8400 : 17000
/** The last name is still being written when the light goes. */
const WRITING = 1100

const phase = ref<'closed' | 'roll' | 'cut' | 'nothing' | 'voice' | 'talk' | 'card' | 'end'>(power ? 'closed' : 'roll')
const room = ref(0)
const written = ref('')
const roll = useTemplateRef('roll')
let stopMusic = () => {}
let moving: Animation | undefined
const timers: ReturnType<typeof setTimeout>[] = []
const later = (ms: number, then: () => void) => timers.push(setTimeout(then, ms))

onMounted(() => {
  stopMusic = playCredits()
  if (power) later(CLOSED, start)
  else start()
})
onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  clearInterval(pictures)
  stopMusic()
  hush(false)
})

let pictures: ReturnType<typeof setInterval> | undefined
function start() {
  phase.value = 'roll'
  pictures = setInterval(() => (room.value = Math.min(room.value + 1, rooms.length - 1)), ROLL / rooms.length)
  requestAnimationFrame(() => {
    moving = roll.value?.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-(names.length - 1) * 19 - (power ? 46 : 125)}dvh)` }], { duration: ROLL, fill: 'forwards' })
  })
  if (!power) return later(ROLL, () => (phase.value = 'end'))
  ;[...reached].forEach((_, i) => later(ROLL - WRITING + (i * WRITING) / reached.length, () => (written.value = reached.slice(0, i + 1))))
  later(ROLL, cut)
}

/** Everything stops at once: the picture, the music, the wind. */
function cut() {
  clearInterval(pictures)
  moving?.pause()
  stopMusic()
  sfx.cut()
  hush(true)
  phase.value = 'cut'
  later(1500, () => (phase.value = 'nothing'))
  later(4000, () => (phase.value = 'voice'))
}

const position = ref(0)
const spoken = computed<Line | undefined>(() => (phase.value === 'voice' ? dark : phase.value === 'talk' ? after[position.value] : undefined))
const { shown, done, finish } = useTypewriter(() => spoken.value?.text ?? '', () => sfx.letter(spoken.value!.who))
/** Whoever holds the torch. Their face stays as it was while somebody else speaks. */
const face = computed(() => after.slice(0, position.value + 1).filter((l): l is Line & { who: Suspect } => hasFace(l.who)).at(-1))

function next() {
  if (!spoken.value) return
  if (!done.value) return finish()
  if (phase.value === 'voice') {
    phase.value = 'talk'
    return sfx.lamp()
  }
  if (position.value < after.length - 1) {
    position.value++
    if (position.value === after.length - 1) sfx.sting()
    return
  }
  phase.value = 'card'
  later(1100, turn)
}

/** The other cards of this story, as they are on the suspects page, and then one more. */
const others = story.levels.filter((l) => !l.secret).map(({ interrogation, profile, search }) => ({
  name: interrogation?.suspect ?? profile.tab ?? profile.name,
  who: interrogation?.suspect,
  url: interrogation ? paintedPerson(interrogation.suspect, 'broken' satisfies Mood) : search.painting.url,
}))
const turned = ref(false)
function turn() {
  turned.value = true
  sfx.slam()
}
function leave() {
  if (!power) caseStore.go('results')
  else if (caseStore.nextLevel) caseStore.play(caseStore.nextLevel)
  else caseStore.go('levels')
}
</script>

<template>
  <main class="relative h-dvh overflow-hidden bg-black" :class="{ 'animate-shake': turned && settings.shake }">
    <template v-if="phase === 'closed' || phase === 'roll' || phase === 'end'">
      <img v-for="(url, i) in rooms" :key="url" :src="url" alt="" class="absolute inset-0 size-full object-cover" :class="i === room ? 'still' : 'invisible'" />
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#04070d99,#04070de6)]" />
    </template>

    <section v-if="phase === 'closed'" class="absolute inset-0 flex flex-col items-center justify-center gap-5 p-4 text-center short:gap-2">
      <h1 class="animate-curtain font-display text-8xl leading-none [text-shadow:0_3px_18px_#000] max-sm:text-6xl short:text-6xl">Case closed</h1>
      <p class="font-title text-2xl text-frost short:text-xl">{{ story.title }}: {{ story.tagline }}</p>
      <p class="flex gap-1.5" role="img" :aria-label="`${earned} of 3 stars`">
        <svg v-for="n in 3" :key="n" viewBox="0 0 24 24" class="size-10 short:size-8" :class="n <= earned ? 'fill-frost' : 'fill-night stroke-edge'" aria-hidden="true"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.6l-6.4 3.7 1.6-7.1L1.8 9.4 9 8.6z" /></svg>
      </p>
      <p class="text-lg tabular-nums">{{ caseStore.total }} points</p>
    </section>

    <!-- When the light goes, only the letters that were on the screen are left for a moment. -->
    <div v-if="phase === 'roll' || phase === 'cut'" ref="roll" class="absolute inset-x-0 top-full px-4 text-center" :class="{ dying: phase === 'cut' }">
      <p v-for="([role, name], i) in names" :key="role" class="flex h-[19dvh] flex-col [text-shadow:0_2px_12px_#000]">
        <span class="text-lg text-frost short:text-sm">{{ role }}</span>
        <span class="font-display text-5xl leading-tight max-sm:text-4xl short:text-3xl">{{ !power || i < names.length - 1 ? name : written }}&#8203;</span>
      </p>
    </div>

    <section v-if="phase === 'end'" class="absolute inset-0 flex flex-col items-center justify-center gap-6 p-4 text-center short:gap-3">
      <h1 class="animate-curtain font-display text-8xl leading-none [text-shadow:0_3px_18px_#000] max-sm:text-6xl short:text-6xl">{{ story.title }}</h1>
      <p class="font-title text-2xl text-frost short:text-xl">Thank you for playing.</p>
      <button type="button" class="btn btn-main" @click="leave">Go on</button>
    </section>
    <button v-if="!power && phase === 'roll'" type="button" class="btn absolute top-3 left-3" @click="leave">Skip</button>

    <button v-if="phase === 'voice'" type="button" class="absolute inset-0 grid w-full cursor-pointer place-items-center p-6 focus-visible:-outline-offset-8" @click="next">
      <span class="text-center">
        <span aria-hidden="true" class="block min-h-[1.4em] font-title text-4xl max-sm:text-3xl">{{ shown }}</span>
        <span class="sr-only" aria-live="assertive">{{ dark?.text }}</span>
        <span class="mt-6 block min-h-[1.5em] text-sm text-paper/70">{{ done ? 'Tap to continue' : '' }}</span>
      </span>
    </button>

    <template v-if="phase === 'talk' && face">
      <PaintedShot :key="`${face.who} ${face.mood}`" :room="paintedRoom('smart-kitchen-talk')!" :suspect="face.who" :mood="face.mood ?? 'calm'" shot="medium" :speaking="face.who" still />
      <div class="torch absolute inset-0" />
      <section class="absolute inset-x-0 bottom-0 mx-auto w-full max-w-5xl p-4 short:p-2">
        <button type="button" class="block w-full cursor-pointer rounded-[3px] border border-edge bg-night/92 p-4 pt-3 text-left short:p-2.5" @click="next">
          <span class="font-title text-lg font-bold" :class="spoken?.who === 'You' ? 'text-paper' : 'text-frost'">{{ spoken?.who }}</span>
          <span aria-hidden="true" class="mt-1 block min-h-[2.8em] font-title text-2xl leading-snug max-sm:min-h-[5.6em] max-sm:text-xl short:text-lg">{{ shown }}</span>
          <span class="sr-only" aria-live="polite">{{ spoken?.text }}</span>
          <span class="mt-1 block text-sm text-paper/85">{{ done ? 'Tap to continue' : 'Tap to skip' }}</span>
        </button>
      </section>
    </template>

    <section v-if="phase === 'card'" class="absolute inset-0 flex flex-col items-center justify-center gap-10 p-4 text-center max-sm:gap-7 short:gap-3">
      <ul class="flex flex-wrap items-end justify-center gap-5 max-sm:max-w-80 max-sm:gap-4 short:gap-3">
        <li v-for="other in others" :key="other.name" class="old font-title font-bold text-paper/60 short:text-sm">
          <span class="frame"><img :src="other.url" alt="" :class="other.who ? 'face' : 'size-full object-cover'" :style="other.who && faceAt(other.who)" /></span>
          {{ other.name }}
        </li>
        <li class="new font-title font-bold text-frost short:text-sm" :class="{ turned }">
          <span class="card" aria-hidden="true"><span class="frame back" /><span class="frame front"><i /></span></span>
          <span :class="{ invisible: !turned }">?</span>
        </li>
      </ul>
      <div class="flex min-h-44 flex-col items-center gap-5 short:min-h-24 short:gap-2" aria-live="polite">
        <template v-if="turned">
          <h2 class="animate-curtain font-display text-7xl leading-none text-balance max-sm:text-5xl short:text-4xl">{{ card }}</h2>
          <p v-if="!caseStore.nextLevel" class="text-lg text-frost short:text-base">The last part of the story is coming soon.</p>
          <button type="button" class="btn btn-main" @click="leave">{{ caseStore.nextLevel ? 'Go on' : 'Back to the suspects' }}</button>
        </template>
      </div>
    </section>
  </main>
</template>

<style scoped>
@reference '../style.css';

.still { animation: closer 9s ease-out both; }
@keyframes closer { to { transform: scale(1.09); } }

.dying { color: #46525e; span { color: inherit; text-shadow: none; } }

/* One torch, in a hand that is not quite steady. */
.torch { background: radial-gradient(circle at 50% 30%, #ffdca326 0, #ffdca314 13dvh, #020409b3 34dvh, #020409f5 58dvh); animation: sway 5s ease-in-out infinite; scale: 1.15; }
@keyframes sway { 50% { translate: 1.2% -0.8%; } }

.frame { @apply mx-auto mb-1 block size-28 overflow-hidden rounded-[3px] border border-edge bg-[radial-gradient(#4e6070,#1b242c)] max-sm:size-20 short:size-17; }
.old .frame { filter: brightness(0.42) saturate(0.5); }
.face { width: 250%; max-width: none; transform: translate(calc((0.18 - var(--across)) * 100%), calc((0.135 - var(--down)) * 70%)); }

.new { perspective: 700px; }
.card { position: relative; display: block; transform-style: preserve-3d; transition: transform 0.7s cubic-bezier(0.5, 0, 0.2, 1); .frame { backface-visibility: hidden; } }
.turned .card { transform: rotateY(180deg); }
.back { background: repeating-linear-gradient(45deg, #1b2733 0 7px, #101923 7px 14px); }
/* Nobody's face. Only the line of light that has been on every wall. */
.front { position: absolute; inset: 0; margin: 0; border-color: var(--color-frost); background: #020409; box-shadow: 0 0 26px #58b4ff73; transform: rotateY(180deg); i { position: absolute; inset: 50% 0 auto; height: 3px; background: #a9dcff; box-shadow: 0 0 14px 3px #58b4ff; animation: speak 3.2s ease-in-out infinite; } }
@keyframes speak { 50% { box-shadow: 0 0 6px 1px #58b4ff; opacity: 0.55; } }

@media (prefers-reduced-motion: reduce) { .still, .torch, .front i { animation: none; } .card { transition: none; } }
</style>
