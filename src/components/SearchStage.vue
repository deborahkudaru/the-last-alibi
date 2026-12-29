<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { loadAll, roomPictures } from '../art/warmUp'
import { sfx } from '../audio/sound'
import type { EvidenceId } from '../data/evidence'
import type { SearchHandle } from '../game/createSearch'
import { PAR_TIME, timeBonus } from '../game/searchRound'
import type { Target } from '../levels/types'
import { useCaseStore } from '../stores/case'
import EvidenceCard from './EvidenceCard.vue'
import GameDialog from './GameDialog.vue'
import RoomDoor from './RoomDoor.vue'

/** Long enough to see the door, even when the room loads at once. */
const DOOR_TIME = 900
/** Seconds without a find before somebody helps, and before they point, again and again. */
const STUCK = { tell: 30, point: 20 }
const SCENE_MIDDLE = 360
/** The game engine is about as heavy as this many pictures. */
const ENGINE = 8

const props = defineProps<{ paused: boolean }>()
const caseStore = useCaseStore()
const { title, search, help } = caseStore.level
const holder = useTemplateRef('holder')

const state = ref<'loading' | 'opening' | 'briefing' | 'playing' | 'failed'>('loading')
const listed = shallowRef<(Target | null)[]>([])
const hud = ref({ score: 0, combo: 0, found: 0, total: 0, left: PAR_TIME, hintIn: 0 })
const newEvidence = ref<EvidenceId | null>(null)
const notice = ref('')
/** What somebody says to a player who has found nothing for a while. */
const push = ref('')
/** The words move down when the thing is near the top, so they never cover it. */
const pushLow = ref(false)
/** The picture was lost, and then whether it is taking too long to come back. */
const dark = ref(false)
const stuck = ref(false)

const progress = ref(0)

let game: SearchHandle | undefined
let unmounted = false
let noticeTimer: ReturnType<typeof setTimeout> | undefined
let finishTimer: ReturnType<typeof setTimeout> | undefined
let stuckTimer: ReturnType<typeof setTimeout> | undefined
let pushTimer: ReturnType<typeof setTimeout> | undefined
/** The thing they are talking about, and when they speak next. */
let about: Target | undefined
let helpAt = STUCK.tell

function say(text: string) {
  notice.value = text
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => (notice.value = ''), 4200)
}

function sync() {
  if (!game) return
  const { round, seconds, hintReadyAt } = game.scene
  listed.value = [...round.listed]
  hud.value = {
    score: round.score,
    combo: round.combo,
    found: round.found,
    total: round.total,
    left: Math.max(0, Math.ceil(PAR_TIME - seconds)),
    hintIn: Math.max(0, Math.ceil(hintReadyAt - seconds)),
  }
  helpIfStuck()
}

/** Things can be moved, so ask the round where it is. */
function keepClearOf({ id }: Target) {
  pushLow.value = (game!.scene.round.listed.find((t) => t?.id === id)?.y ?? SCENE_MIDDLE) < SCENE_MIDDLE
}

function tell(text: string) {
  push.value = text
  clearTimeout(pushTimer)
  pushTimer = setTimeout(() => (push.value = ''), 9000)
  sfx.hint()
}

/** First what it looks like, and then where it is. Always the thing that has waited longest. */
function helpIfStuck() {
  if (!game || !help || game.scene.seconds < helpAt) return
  helper.value = help.who
  if (about) {
    if (!game.scene.pointAt(about.id)) return
    tell(help.look)
  } else {
    about = search.targets.find(({ id }) => game!.scene.round.listed.some((t) => t?.id === id))
    if (!about) return
    tell(help.search[about.id]!)
  }
  keepClearOf(about)
  helpAt = game.scene.seconds + STUCK.point
}

function finishIfDone() {
  if (!game?.scene.round.done || newEvidence.value) return
  caseStore.scores.search = game.scene.round.score + timeBonus(game.scene.seconds)
  game.scene.freeze(true)
  finishTimer = setTimeout(() => caseStore.go(caseStore.level.closeUp.last ? 'accusation' : 'closeUp'), 1100)
}

function onFound(target: Target, combo: number) {
  sfx.found(combo)
  about = undefined
  push.value = ''
  helpAt = game!.scene.seconds + STUCK.tell
  if (target.evidence) {
    const id = target.evidence
    caseStore.addEvidence(id)
    newEvidence.value = id
  }
  // Runs after the scene has finished handling this tap.
  queueMicrotask(finishIfDone)
}

function onBlackout(started: boolean) {
  const { kind, startText, endText } = search.blackout
  if (kind === 'dust') sfx[started ? 'gust' : 'door']()
  else if (kind === 'smoke') sfx[started ? 'sizzle' : 'door']()
  else if (kind === 'balloons') sfx[started ? 'pop' : 'wipe']()
  else if (kind === 'shutters' || kind === 'corners' || kind === 'alarm') sfx.hint()
  else if (kind === 'lies') sfx.crackle()
  else if (kind === 'screens') sfx[started ? 'powerUp' : 'powerDown']()
  else if (kind === 'headlamps') sfx.rollDoor()
  else if (kind === 'tidy' || kind === 'footsteps') sfx.hint()
  else if (kind === 'match') sfx[started ? 'door' : 'lamp']()
  else sfx[started ? 'powerDown' : 'powerUp']()
  say(started ? startText : endText)
}

let speech = 0
function onTwist() {
  const { kind, heard } = search.blackout
  // With lies, the warning comes first and stays long enough to be read.
  if (heard && !(kind === 'lies' && speech === 0)) say(heard[(kind === 'lies' ? speech - 1 : speech) % heard.length]!)
  speech++
  if (kind === 'footsteps') say('Footsteps! Touch nothing.')
  sfx[kind === 'footsteps' ? 'steps' : kind === 'balloons' ? 'pop' : kind === 'match' ? 'match' : kind === 'shutters' ? 'shutter' : kind === 'screens' || kind === 'lies' ? 'crackle' : kind === 'alarm' ? 'alarm' : 'lamp']()
}

function onPicture(lost: boolean) {
  dark.value = lost
  stuck.value = false
  clearTimeout(stuckTimer)
  if (lost) stuckTimer = setTimeout(() => (stuck.value = true), 4000)
}

function reload() {
  window.location.reload()
}

/** Whoever answers first is not a friend. Then somebody else takes over. */
const trapped = ref(help?.trap !== undefined)
const helper = ref(help?.who)
let trapTimer: ReturnType<typeof setTimeout> | undefined
function springTrap() {
  const { who, text, stopped } = help!.trap!
  trapped.value = false
  helper.value = who
  pushLow.value = false
  tell(text)
  trapTimer = setTimeout(() => {
    helper.value = help!.who
    tell(stopped)
  }, 5200)
}

function hint() {
  if (trapped.value) return springTrap()
  clearTimeout(trapTimer)
  helper.value = help?.who
  const target = game?.scene.hint()
  if (!target) return
  if (!help?.button) return sfx.hint()
  // The hint button is somebody, so they say something too.
  keepClearOf(target)
  tell(help.search[target.id]!)
}

watch(
  () => props.paused || dark.value || newEvidence.value !== null || state.value !== 'playing',
  (frozen) => game?.scene.freeze(frozen),
)

function start() {
  state.value = 'playing'
  game?.scene.begin()
}

function closeCard() {
  newEvidence.value = null
  finishIfDone()
}

function onKey(event: KeyboardEvent) {
  const usingButton = event.target instanceof HTMLButtonElement && (event.key === 'Enter' || event.key === ' ')
  if (state.value !== 'playing' || game?.scene.frozen || usingButton) return
  // Moving the crosshair leaves any button used before, so Enter picks things up again.
  if (event.key.startsWith('Arrow') && document.activeElement instanceof HTMLButtonElement) document.activeElement.blur()
  if (game?.scene.key(event.key, event.type === 'keydown')) event.preventDefault()
}

onMounted(async () => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('keyup', onKey)
  const door = new Promise((resolve) => setTimeout(resolve, DOOR_TIME))
  // The pictures and the game engine come down side by side.
  const pictures = roomPictures(search)
  const parts = pictures.length + ENGINE
  void loadAll(pictures, () => (progress.value += 1 / parts))
  try {
    const { createSearch } = await import('../game/createSearch')
    progress.value += ENGINE / parts
    if (unmounted || !holder.value) return
    const created = await createSearch(holder.value, search, { onFound, onBlackout, onTwist, onPicture, onMiss: () => sfx.miss(), onChange: sync })
    if (unmounted) return created.destroy()
    game = created
    game.scene.freeze(true)
    sync()
    await door
    if (!unmounted) state.value = 'opening'
  } catch (error) {
    console.error(error)
    state.value = 'failed'
  }
})

onBeforeUnmount(() => {
  unmounted = true
  clearTimeout(noticeTimer)
  clearTimeout(finishTimer)
  clearTimeout(stuckTimer)
  clearTimeout(pushTimer)
  clearTimeout(trapTimer)
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('keyup', onKey)
  game?.destroy()
})
</script>

<template>
  <main class="relative flex h-dvh flex-col overflow-hidden short:flex-row">
    <h1 class="sr-only">Search: {{ title }}</h1>
    <div class="relative min-h-0 min-w-0 flex-1">
      <div ref="holder" class="absolute inset-0 touch-none overflow-hidden" />
      <!-- Without this, a lost picture is a blank white room. -->
      <div v-if="dark" role="alert" class="absolute inset-0 z-10 grid place-content-center justify-items-center gap-4 bg-night p-6 text-center">
        <p class="font-title text-3xl font-bold text-frost">The lights are out</p>
        <p>{{ stuck ? 'They are not coming back. Reload to search this room again. Your finished suspects are saved.' : 'Your search is paused. One moment.' }}</p>
        <button v-if="stuck" type="button" class="btn btn-main" @click="reload">Reload</button>
      </div>
      <div v-if="state === 'failed'" role="alert" class="absolute inset-0 z-10 grid place-content-center justify-items-center gap-4 bg-night p-6 text-center">
        <p class="font-display text-3xl text-frost">The door will not open</p>
        <p>The connection dropped before the room arrived.</p>
        <button type="button" class="btn btn-main" @click="reload">Try again</button>
      </div>
      <!-- The speaker is on the screens at the top, so the words go to the bottom. -->
      <p class="pointer-events-none absolute inset-x-0 text-center" :class="search.blackout.kind === 'screens' ? 'bottom-4 short:bottom-2' : 'top-[7%] max-sm:top-16 short:top-2'" aria-live="polite">
        <span v-if="notice" :key="notice" class="mx-3 inline-block animate-pop bg-night/90 px-6 py-3 font-title text-2xl text-frost max-sm:text-xl short:px-4 short:py-1.5 short:text-lg">{{ notice }}</span>
      </p>
      <p class="pointer-events-none absolute inset-x-0 text-center" :class="pushLow ? 'bottom-4 short:bottom-2' : 'top-[7%] max-sm:top-16 short:top-2'" aria-live="polite">
        <span v-if="push && !notice" :key="push" class="mx-3 inline-block max-w-xl animate-pop border-l-4 border-frost bg-night/90 px-5 py-2.5 text-left font-title text-xl leading-snug max-sm:text-lg short:px-4 short:py-1.5 short:text-base"><b class="block text-base text-frost short:text-sm">{{ helper }}</b>{{ push }}</span>
      </p>
      <p v-if="hud.combo > 1 && !(notice && search.blackout.kind === 'screens')" :key="hud.score" class="pointer-events-none absolute bottom-3 left-4 animate-pop font-title text-4xl font-bold text-frost drop-shadow-[0_3px_0_#0d0906]">
        x{{ hud.combo }}
      </p>
    </div>

    <section aria-label="Search list" class="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 border-t border-edge bg-panel px-4 py-2 short:w-52 short:flex-col short:flex-nowrap short:items-stretch short:justify-between short:border-t-0 short:border-l-2 short:pt-14">
      <div class="flex gap-5 tabular-nums short:justify-between short:gap-2 short:text-sm">
        <p><span class="block text-xs text-paper/80 short:hidden">Score</span><b class="text-xl text-frost short:text-base">{{ hud.score }}</b></p>
        <p><span class="block text-xs text-paper/80 short:hidden">Bonus time</span><b class="text-xl short:text-base" :class="hud.left < 30 ? 'text-[#ff9b85]' : ''">{{ Math.floor(hud.left / 60) }}:{{ String(hud.left % 60).padStart(2, '0') }}</b></p>
        <p><span class="block text-xs text-paper/80 short:hidden">Found</span><b class="text-xl short:text-base">{{ hud.found }}/{{ hud.total }}</b></p>
      </div>
      <ul class="grid min-w-0 flex-1 basis-80 grid-cols-3 gap-1.5 max-sm:order-1 max-sm:basis-full max-sm:grid-cols-2 short:block short:basis-auto short:space-y-1">
        <!-- Empty slots keep their height, so the scene never shifts under the player's finger. -->
        <li v-for="(target, slot) in listed" :key="slot" class="min-h-[2.1rem] max-sm:min-h-7 short:min-h-7">
          <span v-if="target" :key="target.id" class="block animate-pop border border-edge bg-night px-2 py-1 text-center font-title leading-tight max-sm:px-1 max-sm:text-[clamp(0.76rem,3.55vw,0.95rem)] short:text-sm">{{ target.label }}</span>
        </li>
      </ul>
      <button type="button" class="btn min-w-32 max-sm:ml-auto max-sm:min-w-24 max-sm:px-3 short:min-w-0" :disabled="state !== 'playing' || dark || hud.hintIn > 0" @click="hint">
        {{ hud.hintIn > 0 ? `${help?.button ?? 'Hint'} in ${hud.hintIn}s` : trapped ? help?.trap?.button : (help?.button ?? 'Hint') }}
      </button>
    </section>

    <RoomDoor v-if="state === 'loading' || state === 'opening'" :room="title" :ready="state === 'opening'" :progress="progress" @entered="state = 'briefing'" />
    <GameDialog v-if="state === 'briefing'" :title="`Search: ${title}`" close-label="Start searching" @close="start">
      <p>Find the {{ hud.total }} things on the list. Be quick: finds in a row build a combo, and careless taps cost points.</p>
      <p class="mt-2">Some things are only described. Those are usually the ones that matter.</p>
      <p class="mt-2 text-frost sm:hidden">Drag to look around the room. Pinch to zoom in.</p>
    </GameDialog>
    <EvidenceCard v-if="newEvidence" :id="newEvidence" :key="newEvidence" @close="closeCard" />
  </main>
</template>
