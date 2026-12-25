<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import { ANY_ROOM, isPainted } from '../art/painted'
import { sfx } from '../audio/sound'
import { PEOPLE } from '../data/board'
import { type EvidenceId, isEvidenceId } from '../data/evidence'
import type { Character, EndingId, Line, Mood } from '../levels/types'
import { settings } from '../settings'
import { useCaseStore } from '../stores/case'
import EvidenceArt from './EvidenceArt.vue'
import GameDialog from './GameDialog.vue'
import PaintedShot from './PaintedShot.vue'
import SuspectPortrait from './SuspectPortrait.vue'
import { useTypewriter } from './useTypewriter'

const caseStore = useCaseStore()
const script = caseStore.level.accusation!
const { finale } = script
const choices = script.choices ?? PEOPLE

/** Pointing at someone, listening, or being asked to prove something. */
const phase = ref<'who' | 'talk' | 'prove'>('who')
const cleared = ref<Character[]>([])
const questionIndex = ref(0)
/** Whether each question so far was proven. */
const answers = ref<boolean[]>([])
const proven = computed(() => answers.value.filter(Boolean).length)
const missed = ref(false)
/** In the last chapter there is no way back, so ask first. */
const certain = ref<Character | null>(null)
const mistakes = ref(0)
const choosing = ref(false)
const closed = ref(false)
const jolt = ref(0)

const spoken = ref<Line[]>([])
const position = ref(0)
let afterwards = () => {}
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))

const question = computed(() => script.questions[questionIndex.value]!)
const line = computed<Line | undefined>(() => (phase.value === 'prove' ? question.value.claim : spoken.value[position.value]))
const face = ref<{ who: Character; mood: Mood }>({ who: script.killer, mood: 'calm' })

const { shown, done, finish } = useTypewriter(() => (phase.value === 'who' ? '' : (line.value?.text ?? '')), () => sfx.letter(line.value?.who ?? 'You'))

const camera = useTemplateRef('camera')
watch(jolt, () => {
  if (!settings.shake) return
  const at = ['0 0', '-9px 5px', '8px -6px', '-6px -3px', '4px 4px', '0 0']
  camera.value?.animate(at.map((translate) => ({ translate })), 450)
}, { flush: 'post' })

const shot = computed(() => (face.value.mood === 'shocked' || face.value.mood === 'broken' ? 'close' : 'medium'))

/** The portrait keeps its last expression while you are the one speaking. */
function look() {
  if (line.value && line.value.who !== 'You') face.value = { who: line.value.who, mood: line.value.mood ?? 'calm' }
  if (line.value?.mood === 'shocked') jolt.value++
}

function say(lines: Line[], then: () => void) {
  spoken.value = lines
  position.value = 0
  afterwards = then
  phase.value = 'talk'
  look()
}

function demandProof() {
  phase.value = 'prove'
  look()
}

function next() {
  if (!done.value) return finish()
  if (phase.value === 'prove') {
    choosing.value = true
  } else if (position.value < spoken.value.length - 1) {
    position.value++
    look()
  } else {
    afterwards()
  }
}

function point(who: Character) {
  if (finale) certain.value = who
  else accuse(who)
}

function accuse(who: Character) {
  certain.value = null
  face.value = { who, mood: 'shocked' }
  jolt.value++
  sfx.slam()
  if (who === script.killer) return say(script.opening, demandProof)
  if (finale) return say(script.wrong[who]!, () => end('free'))
  mistakes.value++
  cleared.value.push(who)
  say(script.wrong[who]!, () => (phase.value = 'who'))
}

function present(id: EvidenceId) {
  choosing.value = false
  jolt.value++
  if (!question.value.proof.includes(id)) {
    mistakes.value++
    sfx.miss()
    if (finale && missed.value) {
      return say([question.value.miss, { who: 'You', text: 'You have nothing else to show. She has slipped past that one.' }], () => answer(false))
    }
    missed.value = true
    return say([question.value.miss, { who: 'You', text: question.value.hint }], demandProof)
  }
  sfx.slam()
  const { hit } = question.value
  say(hit, () => answer(true))
  answers.value[questionIndex.value] = true
}

function answer(right: boolean) {
  answers.value[questionIndex.value] = right
  missed.value = false
  if (questionIndex.value < script.questions.length - 1) {
    questionIndex.value++
    return demandProof()
  }
  if (!finale) return say(script.confession!, closeCase)
  // The last question is always the motive. Without it, nobody hears about the pit.
  const ending = proven.value < 3 ? 'free' : right && proven.value >= script.questions.length - 1 ? 'whole' : 'half'
  say(finale[ending].lines, () => end(ending))
}

function end(ending: EndingId) {
  caseStore.reachEnding(ending)
  if (ending !== 'free') return closeCase()
  caseStore.scores.interrogation = 0
  caseStore.go('epilogue')
}

function closeCase() {
  closed.value = true
  jolt.value++
  sfx.slam()
  timer = setTimeout(() => {
    caseStore.scores.interrogation = finale ? proven.value * 350 : Math.max(300, 1750 - mistakes.value * 250)
    caseStore.go('epilogue')
  }, 2600)
}

// Whatever the player tied to the killer on their board is offered first.
const tied = computed(() =>
  caseStore.strings.filter((pair) => pair.includes(script.killer)).flatMap((pair) => pair.filter(isEvidenceId)),
)
const groups = computed(() =>
  [
    { title: `Tied to ${script.killer} on your board`, items: caseStore.notebook.filter((item) => tied.value.includes(item.id)) },
    { title: 'Everything else', items: caseStore.notebook.filter((item) => !tied.value.includes(item.id)) },
  ].filter((group) => group.items.length > 0),
)
</script>

<template>
  <main class="relative h-dvh overflow-hidden bg-[radial-gradient(ellipse_at_50%_20%,#2c4d6b_0%,#101f30_45%,#04080e_85%)]">
    <section v-if="phase === 'who'" class="flex h-full flex-col items-center justify-center gap-6 overflow-y-auto p-5 max-sm:pt-18 short:gap-2 short:pt-3">
      <div class="text-center">
        <h1 class="font-title text-5xl font-bold max-sm:text-3xl short:text-2xl">{{ script.prompt?.title ?? 'Who killed Victor Pam?' }}</h1>
        <p class="mt-2 text-lg text-frost short:mt-0 short:text-base">{{ script.prompt?.text ?? 'Everybody is in the living room. Point at one of them.' }}</p>
      </div>
      <ul class="grid w-full gap-4 short:max-w-3xl short:gap-2" :class="choices.length > 3 ? 'max-w-6xl grid-cols-4 max-sm:grid-cols-2' : 'max-w-4xl grid-cols-3 max-sm:gap-2'">
        <li v-for="who in choices" :key="who">
          <button
            type="button"
            class="group w-full cursor-pointer border-2 border-edge bg-night text-center transition-[transform,border-color] duration-200 hover:not-disabled:-translate-y-2 hover:not-disabled:border-blood disabled:cursor-default"
            :disabled="cleared.includes(who)"
            @click="point(who)"
          >
            <span class="block overflow-hidden bg-[radial-gradient(ellipse_at_50%_0%,#7fb0d6,#12202f_75%)] px-2 pt-3">
              <SuspectPortrait :who="who" mood="nervous" aria-hidden="true" class="mx-auto h-[min(20rem,42dvh)] max-w-full group-disabled:brightness-25 max-sm:h-[24dvh]" />
            </span>
            <span class="block py-2 font-title text-2xl font-bold max-sm:text-xl short:py-1 short:text-lg">{{ who }}</span>
            <span v-if="cleared.includes(who)" class="block pb-2 text-frost short:pb-1 short:text-sm">{{ who === 'Abigail' ? 'No proof' : 'Did not do it' }}</span>
          </button>
        </li>
      </ul>
    </section>

    <template v-else>
      <h1 class="sr-only">The accusation</h1>
      <div ref="camera" class="absolute -inset-3">
        <PaintedShot v-if="isPainted(face.who)" :key="`painted-${face.who}`" :room="caseStore.level.search.painting?.talk ?? ANY_ROOM" :suspect="face.who" :mood="face.mood" :shot="shot" :speaking="face.who" />
        <SuspectPortrait v-else :key="face.who" alive :who="face.who" :mood="face.mood" :stress="0.4" :speech="line?.who === 'You' ? '' : shown" class="absolute bottom-[24%] left-1/2 h-[72%] max-w-full -translate-x-1/2 max-sm:bottom-[29%] max-sm:h-[55%] short:-top-[6%] short:bottom-auto short:h-[80%]" />
      </div>
      <div class="absolute top-4 left-4 short:top-2" role="img" :aria-label="`${proven} of ${script.questions.length} things proven`">
        <p class="font-title text-lg">Proven</p>
        <div class="mt-1 flex gap-1.5"><i v-for="(_, i) in script.questions" :key="i" class="h-3 w-8 border-2 border-frost max-sm:w-5" :class="answers[i] ? 'bg-frost' : answers[i] === false ? 'bg-blood' : 'bg-night'" /></div>
      </div>
      <section class="absolute inset-x-0 bottom-0 mx-auto w-full max-w-5xl p-4 short:p-2">
        <button type="button" class="block w-full cursor-pointer border-2 border-edge bg-night/92 p-4 pt-3 text-left short:p-2.5" @click="next">
          <span class="font-title text-lg font-bold" :class="line?.who === 'You' ? 'text-paper' : 'text-frost'">{{ line?.who }}</span>
          <span aria-hidden="true" class="mt-1 block min-h-[2.8em] font-title text-2xl leading-snug max-sm:min-h-[5.6em] max-sm:text-xl short:text-lg" :class="{ italic: phase === 'prove' }">{{ shown }}</span>
          <span class="sr-only" aria-live="polite">{{ line?.text }}</span>
          <span class="mt-1 block text-sm text-paper/85">{{ !done ? 'Tap to skip' : phase === 'prove' ? 'Prove this wrong' : 'Tap to continue' }}</span>
        </button>
        <div class="mt-3 flex min-h-11 justify-center short:mt-2">
          <button v-if="phase === 'prove'" type="button" class="btn btn-main" @click="choosing = true">Show your proof</button>
        </div>
      </section>
    </template>

    <GameDialog v-if="certain" :title="`Accuse ${certain}?`" close-label="Not yet" @close="certain = null">
      <p class="text-lg">You only get one chance at this. Are you sure?</p>
      <button type="button" class="btn mt-4 border-blood! bg-blood! text-white!" @click="accuse(certain)">Accuse {{ certain }}</button>
    </GameDialog>

    <GameDialog v-if="choosing" title="What proves it?" close-label="Go back" @close="choosing = false">
      <p class="border-l-4 border-frost pl-3 font-title text-lg italic">{{ question.claim.text }}</p>
      <section v-for="group in groups" :key="group.title">
        <h3 class="mt-4 mb-2 font-bold text-frost">{{ group.title }}</h3>
        <ul class="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <li v-for="item in group.items" :key="item.id">
            <button type="button" class="flex size-full cursor-pointer flex-col items-center gap-2 border-2 border-edge bg-night p-2 text-center transition-colors hover:border-frost" @click="present(item.id)">
              <EvidenceArt :id="item.id" class="size-20 short:size-14" />
              <b class="font-title leading-tight">{{ item.name }}</b>
            </button>
          </li>
        </ul>
      </section>
    </GameDialog>

    <div v-if="closed" class="absolute inset-0 grid place-items-center bg-night/70" role="alert">
      <p class="animate-slam border-y-8 border-night bg-frost px-12 py-4 text-center font-title text-7xl font-bold text-night max-sm:px-6 max-sm:text-5xl">Case closed</p>
    </div>
  </main>
</template>
