<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import { hasFace } from '../art/painted'
import { sfx } from '../audio/sound'
import type { EvidenceId } from '../data/evidence'
import type { Bluff, Line, Mood, Suspect } from '../levels/types'
import { settings } from '../settings'
import { useCaseStore } from '../stores/case'
import EvidenceArt from './EvidenceArt.vue'
import GameDialog from './GameDialog.vue'
import PaintedShot from './PaintedShot.vue'
import { useTypewriter } from './useTypewriter'

const TRUST = 3
const caseStore = useCaseStore()
const script = caseStore.level.interrogation!
const backdrop = caseStore.level.search.painting.talk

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
/** Wrong evidence, and every time through the statements after the first. */
let strikes = 0
let laps = 0
/** Waits until the suspect has finished. */
let push: Line | null = null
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

// The portrait keeps its last expression while somebody without a picture is speaking.
const face = computed<{ who: Suspect; mood: Mood }>(() => {
  const spoken = [...lines.value.slice(0, position.value + 1)].reverse().find((l) => hasFace(l.who))
  const current = hasFace(line.value.who) ? line.value : spoken
  const who = current && hasFace(current.who) ? current.who : script.suspect
  return { who, mood: current?.mood ?? (phase.value === 'breakdown' ? 'nervous' : 'calm') }
})

const { shown, done, finish } = useTypewriter(() => (briefed.value ? line.value.text : ''), () => sfx.letter(line.value.who))

watch([line, briefed], () => briefed.value && line.value.sound && sfx[line.value.sound]())

/** Cuts like a film: wide to begin, closer for an answer that matters, and both of them when somebody else speaks. */
const shot = computed(() => {
  if (face.value.who !== script.suspect) return 'two'
  if (phase.value === 'opening' && line.value.who !== 'You') return 'wide'
  if (slam.value) return 'close'
  if (reply.value && hasFace(reply.value.who) && line.value.mood !== 'angry') return 'close'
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
    reply.value = push
    push = null
    effect.value = ''
    return
  }
  if (phase.value === 'testimony') {
    position.value = (position.value + 1) % round.value.testimony.length
    if (position.value === 0 && ++laps > 1) {
      strike()
      reply.value = push
      push = null
    }
  } else if (position.value < lines.value.length - 1) {
    position.value++
    if (line.value.mood === 'shocked') jolt.value++
  } else if (phase.value === 'opening' || roundIndex.value < script.rounds.length - 1) {
    if (phase.value === 'breakdown') roundIndex.value++
    phase.value = 'testimony'
    position.value = 0
    strikes = laps = 0
  } else {
    caseStore.scores.interrogation = Math.max(300, 1000 + trust.value * 250 + bluffs.value * 250 - penalties.value * 300)
    caseStore.go('results')
  }
}

/** From the second time, somebody helps. After that they say it plainly. */
function strike() {
  const { help } = caseStore.level
  const text = help?.rounds?.[roundIndex.value]?.[Math.min(++strikes, 3) - 2]
  if (help && text) push = { who: help.who, text }
}

function press() {
  reply.value = statement.value?.press ?? null
}

function say(kind: 'comfort' | 'bluff', approach: Bluff) {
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
    effect.value = approach.effect ?? 'Your bluff worked. Listen to that statement again.'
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

/** What was just found is usually what is needed, so nobody has to scroll for it. */
const newestFirst = computed(() => [...caseStore.notebook].reverse())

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
  strike()
}

function calmDown() {
  penalties.value++
  trust.value = TRUST
  position.value = 0
}

onBeforeUnmount(() => clearTimeout(slamTimer))
</script>

<template>
  <main class="relative h-dvh overflow-hidden">
    <h1 class="sr-only">Question {{ caseStore.level.profile.name }}</h1>
    <div ref="camera" class="absolute -inset-3">
      <PaintedShot :room="backdrop" :suspect="script.suspect" :mood="suspectMood" :shot="shot" :other="face.who" :other-mood="face.mood" :speaking="line.who === 'You' || hasFace(line.who) ? face.who : undefined" />
    </div>

    <div class="absolute top-3 left-3 bg-night/75 px-2.5 pt-0.5 pb-2 short:top-1.5" role="img" :aria-label="`Trust: ${trust} of ${TRUST}`">
      <p class="font-title text-lg">Trust</p>
      <div class="mt-1 flex gap-1.5"><i v-for="n in TRUST" :key="n" class="h-3 w-10 rounded-[3px] border border-frost transition-colors" :class="n <= trust ? 'bg-frost' : 'bg-night'" /></div>
    </div>

    <section class="absolute inset-x-0 bottom-0 mx-auto w-full max-w-5xl p-4 short:p-2">
      <button type="button" class="block w-full cursor-pointer rounded-[3px] border border-edge bg-night/92 p-4 pt-3 text-left short:p-2.5" :class="{ 'house-speaks': line.who === 'Kiki' }" @click="next">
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
        <div v-if="inTestimony" class="grid w-full gap-2 sm:grid-cols-3 short:grid-cols-4" :class="{ invisible: !done }">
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
      <p class="mt-3">You also choose how to speak. Kind words win trust. Pushing gets you more detail. A bluff can shake a liar, or cost you trust. If you lose all of it, the talking stops.</p>
    </GameDialog>

    <GameDialog v-if="choosing" title="What proves this is a lie?" close-label="Go back" @close="choosing = false">
      <p class="border-l-4 border-frost pl-3 font-title text-lg italic">{{ statement?.text }}</p>
      <ul class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <li v-for="item in newestFirst" :key="item.id">
          <button type="button" class="flex size-full cursor-pointer flex-col items-center gap-2 rounded-[3px] border border-edge bg-night p-2 text-center transition-colors hover:border-frost" @click="present(item.id)">
            <EvidenceArt :id="item.id" class="size-20 short:size-14" />
            <b class="font-title leading-tight">{{ item.name }}</b>
          </button>
        </li>
      </ul>
    </GameDialog>

    <!-- Over the words, so it never covers a face. -->
    <div v-if="slam" class="absolute inset-0 flex items-end justify-center bg-blood/35 pb-[9dvh]" role="alert">
      <div class="absolute inset-0 animate-flash bg-paper opacity-0" />
      <p class="animate-slam border-y-8 border-paper bg-blood px-12 py-4 text-center font-title text-7xl font-bold text-white max-sm:px-6 max-sm:text-5xl">Lie exposed</p>
    </div>
  </main>
</template>

<style scoped>
@reference '../style.css';

/* Kiki is a line of light on the wall, so her words have one too. */
.house-speaks { @apply border-t-[#8fd0ff]; box-shadow: 0 -1px 14px #58b4ffb3, inset 0 6px 14px -8px #58b4ff99; }

.choice {
  @apply min-h-11 cursor-pointer rounded-[3px] border border-edge bg-night/92 px-3 py-1.5 text-left font-title text-lg leading-tight transition-colors hover:border-frost hover:bg-panel disabled:cursor-default disabled:text-paper/55 disabled:hover:border-edge max-sm:text-base short:text-base;
  b { @apply block font-sans text-sm font-bold text-frost max-sm:inline short:inline; }
}
</style>
