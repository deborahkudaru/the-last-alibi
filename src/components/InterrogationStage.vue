<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import { ANY_ROOM, isPainted, paintedPerson } from '../art/painted'
import { sfx } from '../audio/sound'
import type { EvidenceId } from '../data/evidence'
import type { Approach, Character, Line, Mood } from '../levels/types'
import { settings } from '../settings'
import { useCaseStore } from '../stores/case'
import EvidenceArt from './EvidenceArt.vue'
import GameDialog from './GameDialog.vue'
import PaintedShot from './PaintedShot.vue'
import SuspectPortrait from './SuspectPortrait.vue'
import { useTypewriter } from './useTypewriter'

const TRUST = 3
const caseStore = useCaseStore()
const script = caseStore.level.interrogation!
const backdrop = isPainted(script.suspect) ? (caseStore.level.search.painting?.talk ?? ANY_ROOM) : undefined

const briefed = ref(false)
const phase = ref<'opening' | 'testimony' | 'breakdown'>('opening')
const roundIndex = ref(0)
const position = ref(0)
/** A reply that interrupts the testimony, after pressing or presenting. */
const reply = ref<Line | null>(null)
const trust = ref(TRUST)
const penalties = ref(0)
/** Goes up with kind words, and down with bluffs that fail and evidence that proves nothing. */
const kindness = ref(0)
const bluffs = ref(0)
const said = ref(new Set<string>())
/** What the last thing you said did to them. */
const effect = ref('')
const choosing = ref(false)
const slam = ref(false)
const jolt = ref(0)
let slamTimer: ReturnType<typeof setTimeout> | undefined

const shutDown = computed(() => trust.value === 0 && reply.value === null)
const round = computed(() => script.rounds[roundIndex.value]!)
const treated = computed(() => (kindness.value >= 2 ? 'trusting' : kindness.value < 0 ? 'hurt' : undefined))
const lines = computed<Line[]>(() => {
  if (phase.value === 'opening') return script.opening
  return round.value[phase.value].filter((l) => !l.when || l.when === treated.value)
})
const statement = computed(() => round.value.testimony[position.value])
const line = computed<Line>(() => {
  if (shutDown.value) return { who: script.suspect, text: script.shutDown, mood: 'angry' }
  return reply.value ?? lines.value[position.value]!
})
const inTestimony = computed(() => phase.value === 'testimony' && !reply.value && !shutDown.value)

// The portrait keeps its last expression while you are the one speaking.
const face = computed<{ who: Character; mood: Mood }>(() => {
  const spoken = [...lines.value.slice(0, position.value + 1)].reverse().find((l) => l.who !== 'You')
  const current = line.value.who === 'You' ? spoken : line.value
  const who = current && current.who !== 'You' ? current.who : script.suspect
  return { who, mood: current?.mood ?? (phase.value === 'breakdown' ? 'nervous' : 'calm') }
})

const { shown, done, finish } = useTypewriter(() => (briefed.value ? line.value.text : ''), () => sfx.letter(line.value.who))

/** How close the suspect is to breaking. It drives the face and the camera. */
const stress = computed(() => {
  if (face.value.who !== script.suspect) return 0
  if (slam.value) return 1
  if (shutDown.value) return 0.7
  if (phase.value === 'breakdown') return 0.6 + (0.4 * (position.value + 1)) / lines.value.length
  if (phase.value === 'opening') return 0.05
  return 0.15 + (roundIndex.value / script.rounds.length) * 0.4 + (TRUST - trust.value) * 0.12
})

/** Cuts like a film: wide to begin, closer for an answer that matters, and both of them when somebody else speaks. */
const shot = computed(() => {
  if (face.value.who !== script.suspect && paintedPerson(face.value.who, face.value.mood)) return 'two'
  if (phase.value === 'opening' && line.value.who !== 'You') return 'wide'
  if (slam.value) return 'close'
  if (reply.value && reply.value.who !== 'You' && line.value.mood !== 'angry') return 'close'
  return phase.value === 'breakdown' && (face.value.mood === 'shocked' || face.value.mood === 'broken') ? 'close' : 'medium'
})
/** Everybody but the person who interrupts is still in the room, in the mood they were left in. */
const suspectMood = computed(() => (slam.value ? 'shocked' : face.value.who === script.suspect ? face.value.mood : 'broken'))

const camera = useTemplateRef('camera')
watch(jolt, () => {
  if (!settings.shake) return
  const at = ['0 0', '-9px 5px', '8px -6px', '-6px -3px', '4px 4px', '0 0']
  camera.value?.animate(at.map((translate) => ({ translate })), 450)
})

function next() {
  if (!done.value) return finish()
  if (reply.value) {
    reply.value = null
    effect.value = ''
    return
  }
  if (phase.value === 'testimony') {
    position.value = (position.value + 1) % round.value.testimony.length
  } else if (position.value < lines.value.length - 1) {
    position.value++
    if (line.value.mood === 'shocked') jolt.value++
  } else if (phase.value === 'opening' || roundIndex.value < script.rounds.length - 1) {
    if (phase.value === 'breakdown') roundIndex.value++
    phase.value = 'testimony'
    position.value = 0
  } else {
    caseStore.scores.interrogation = Math.max(300, 1000 + trust.value * 250 + bluffs.value * 250 - penalties.value * 300)
    caseStore.go('results')
  }
}

function press() {
  reply.value = statement.value?.press ?? null
}

function say(kind: 'comfort' | 'bluff', approach: Approach & { works?: boolean }) {
  said.value.add(approach.say)
  reply.value = approach.reply
  if (kind === 'comfort') {
    kindness.value++
    trust.value = Math.min(TRUST, trust.value + 1)
    effect.value = `${script.suspect} will remember that you were kind.`
  } else if (approach.works) {
    bluffs.value++
    jolt.value++
    sfx.sting()
    effect.value = 'Your bluff worked. Listen to that statement again.'
  } else {
    kindness.value--
    trust.value--
    jolt.value++
    sfx.miss()
    effect.value = `Your bluff failed. ${script.suspect} trusts you less.`
  }
}

const options = computed(() => {
  const approach = statement.value?.approach
  if (!approach) return []
  return [
    { label: 'Comfort', say: approach.comfort.say, choose: () => say('comfort', approach.comfort) },
    { label: 'Press', say: approach.press, choose: press },
    { label: 'Bluff', say: approach.bluff.say, choose: () => say('bluff', approach.bluff) },
  ]
})

function present(id: EvidenceId) {
  choosing.value = false
  if (statement.value?.brokenBy?.includes(id)) {
    slam.value = true
    jolt.value++
    sfx.slam()
    slamTimer = setTimeout(() => {
      slam.value = false
      phase.value = 'breakdown'
      position.value = 0
    }, 1900)
    return
  }
  trust.value--
  kindness.value--
  jolt.value++
  sfx.miss()
  // The right evidence at the wrong moment deserves a nudge, not a brush-off.
  const early = round.value.testimony.some((s) => s.brokenBy?.includes(id))
  reply.value = early
    ? { who: 'You', text: 'This matters. But it does not contradict what they just said.' }
    : (script.wrong[id] ?? script.wrongDefault)
}

function calmDown() {
  penalties.value++
  trust.value = TRUST
  position.value = 0
}

onBeforeUnmount(() => clearTimeout(slamTimer))
</script>

<template>
  <main class="relative h-dvh overflow-hidden bg-[radial-gradient(ellipse_at_70%_25%,#41698f_0%,#1d3550_35%,#070d16_78%)]">
    <h1 class="sr-only">Question {{ caseStore.level.profile.name }}</h1>
    <div v-if="backdrop" ref="camera" class="absolute -inset-3">
      <PaintedShot :room="backdrop" :suspect="script.suspect" :mood="suspectMood" :shot="shot" :other="face.who" :other-mood="face.mood" :speaking="face.who" />
    </div>
    <template v-else>
    <!-- Living room, out of focus -->
    <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" class="absolute inset-0 size-full blur-md transition-transform duration-[1800ms] ease-out" :style="{ transform: `scale(${1.04 + stress * 0.08})` }" aria-hidden="true">
      <path d="M760 60h330v330H760z" fill="#7697c9" /><path d="M815 60v330M870 60v330M925 60v330M980 60v330M1035 60v330M760 225h330" stroke="#1e2536" stroke-width="9" /><path d="M690 40h90l-30 400h-60zM1070 40h90v400h-60z" fill="#2f364e" />
      <path d="M80 120h180v120H80zM300 90h110v150H300z" fill="#485f81" /><path d="M0 520q300-90 640-60t640-10v270H0z" fill="#293c55" /><path d="M120 330q10-60 60-60t60 60z" fill="#99ccff" /><path d="M176 330h8v160h-8z" fill="#536e93" />
    </svg>
    <!-- One hanging lamp, never quite still -->
    <svg viewBox="0 0 800 720" class="absolute top-0 left-1/2 h-full max-w-none origin-top -translate-x-1/2 animate-lamp" aria-hidden="true">
      <defs><linearGradient id="cone" x2="0" y2="1"><stop stop-color="#cfe8ff" stop-opacity=".5" /><stop offset="1" stop-color="#cfe8ff" stop-opacity="0" /></linearGradient></defs>
      <path d="M352 62h96l250 658H102z" fill="url(#cone)" /><path d="M400 0v34" stroke="#0a121d" stroke-width="5" /><path d="M376 34h48l30 30H346z" fill="#0e1826" /><path d="M350 64h100" stroke="#e9f5ff" stroke-width="6" stroke-linecap="round" />
    </svg>
    <div class="absolute inset-0 bg-linear-to-t from-night via-night/10" />

    <!-- The camera moves in as the suspect starts to break. -->
    <div ref="camera" class="absolute inset-0">
      <div class="absolute inset-0 origin-[50%_38%] transition-transform duration-[1800ms] ease-out" :style="{ transform: `scale(${1 + stress * 0.3})` }">
        <SuspectPortrait :key="face.who" alive :who="face.who" :mood="face.mood" :stress="stress" :speech="line.who === 'You' ? '' : shown" class="absolute bottom-[24%] left-1/2 h-[72%] max-w-full -translate-x-1/2 max-sm:bottom-[29%] max-sm:h-[55%] short:-top-[6%] short:bottom-auto short:h-[80%]" />
      </div>
    </div>
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,transparent_30%,#04070d_85%)] transition-opacity duration-[1800ms]" :style="{ opacity: 0.35 + stress * 0.55 }" />
    </template>

    <div class="absolute top-4 left-4 short:top-2" role="img" :aria-label="`Trust: ${trust} of ${TRUST}`">
      <p class="font-title text-lg">Trust</p>
      <div class="mt-1 flex gap-1.5"><i v-for="n in TRUST" :key="n" class="h-3 w-10 border-2 border-frost transition-colors" :class="n <= trust ? 'bg-frost' : 'bg-night'" /></div>
    </div>

    <section class="absolute inset-x-0 bottom-0 mx-auto w-full max-w-5xl p-4 short:p-2">
      <button type="button" class="block w-full cursor-pointer border-2 border-edge bg-night/92 p-4 pt-3 text-left short:p-2.5" @click="next">
        <span class="font-title text-lg font-bold" :class="line.who === 'You' ? 'text-paper' : 'text-frost'">{{ line.who }}</span>
        <span aria-hidden="true" class="mt-1 block min-h-[2.8em] font-title text-2xl leading-snug max-sm:min-h-[5.6em] max-sm:text-xl short:text-lg" :class="{ italic: inTestimony }">{{ shown }}</span>
        <span class="sr-only" aria-live="polite">{{ line.text }}</span>
        <span class="mt-1 block text-sm text-paper/85">
          <template v-if="!done">Tap to skip</template>
          <template v-else-if="inTestimony">Statement {{ position + 1 }} of {{ round.testimony.length }}. Tap for the next one.</template>
          <template v-else-if="!shutDown">Tap to continue</template>
        </span>
      </button>
      <div class="mt-3 flex min-h-11 flex-wrap items-center justify-center gap-3 short:mt-2">
        <!-- What you can say, in your own words. It waits until they have finished talking. -->
        <div v-if="inTestimony && statement?.approach" class="grid w-full gap-2 sm:grid-cols-3 short:grid-cols-4" :class="{ invisible: !done }">
          <button
            v-for="option in options"
            :key="option.label"
            type="button"
            class="choice"
            :disabled="said.has(option.say)"
            @click="option.choose"
          ><b>{{ option.label }}</b> "{{ option.say }}"</button>
          <button type="button" class="btn btn-main sm:col-span-3 short:col-span-1 short:px-2!" @click="choosing = true">That is a lie. Show evidence</button>
        </div>
        <template v-else-if="inTestimony">
          <button type="button" class="btn" @click="press">Push for more</button>
          <button type="button" class="btn btn-main" @click="choosing = true">That is a lie. Show evidence</button>
        </template>
        <!-- Under the words, so it never covers a face. -->
        <p v-else-if="effect" class="animate-pop border-l-4 border-frost bg-night/92 px-4 py-2 font-title text-lg max-sm:text-base" role="status">{{ effect }}</p>
        <button v-else-if="shutDown" type="button" class="btn btn-main" @click="calmDown">Calm things down and start again</button>
      </div>
    </section>

    <GameDialog v-if="!briefed" :title="`Question ${script.suspect}`" close-label="Start questioning" @close="briefed = true">
      <p>{{ script.briefing }}</p>
      <ol class="mt-3 list-decimal space-y-1 pl-6">
        <li>Tap the words to move through the statements. They repeat until you catch the lie.</li>
        <li>Stop on the lie and choose "That is a lie. Show evidence".</li>
        <li>Pick the evidence that proves it.</li>
      </ol>
      <p v-if="round.testimony.some((s) => s.approach)" class="mt-3">You also choose how to speak. Kind words win trust. Pushing gets you more detail. A bluff can shake a liar, or cost you trust. If you lose all of it, the talking stops.</p>
      <p v-else class="mt-3">Not sure? Push for more on a statement, or read your notebook again. Three wrong tries and the talking stops.</p>
    </GameDialog>

    <GameDialog v-if="choosing" title="What proves this is a lie?" close-label="Go back" @close="choosing = false">
      <p class="border-l-4 border-frost pl-3 font-title text-lg italic">{{ statement?.text }}</p>
      <ul class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <li v-for="item in caseStore.notebook" :key="item.id">
          <button type="button" class="flex size-full cursor-pointer flex-col items-center gap-2 border-2 border-edge bg-night p-2 text-center transition-colors hover:border-frost" @click="present(item.id)">
            <EvidenceArt :id="item.id" class="size-20 short:size-14" />
            <b class="font-title leading-tight">{{ item.name }}</b>
          </button>
        </li>
      </ul>
    </GameDialog>

    <div v-if="slam" class="absolute inset-0 grid place-items-center bg-blood/35" role="alert">
      <div class="absolute inset-0 animate-flash bg-paper opacity-0" />
      <p class="animate-slam border-y-8 border-paper bg-blood px-12 py-4 text-center font-title text-7xl font-bold text-white max-sm:px-6 max-sm:text-5xl">Lie exposed</p>
    </div>
  </main>
</template>

<style scoped>
@reference '../style.css';

.choice {
  @apply min-h-11 cursor-pointer border-2 border-edge bg-night/92 px-3 py-1.5 text-left font-title text-lg leading-tight transition-colors hover:border-frost hover:bg-panel disabled:cursor-default disabled:text-paper/55 disabled:hover:border-edge max-sm:text-base short:text-base;
  b { @apply block font-sans text-sm font-bold text-frost max-sm:inline short:inline; }
}
</style>
