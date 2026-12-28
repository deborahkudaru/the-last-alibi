<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { paintedRoom } from '../art/painted'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()

const BOOKS = [
  { title: 'The green book', colour: '#1f6b46', total: 60, names: ['Alhaja Bello', 'Pastor Dada', 'Mrs. Okafor', 'Dr. Etim', 'Mr. Balogun', 'Yinka (gele)'] },
  { title: 'The red book', colour: '#a32331', total: 75, names: ['Dr. Etim', 'Mr. Lawson', 'Alhaja Bello', 'Madam Rose', 'Chief Idris', 'Pastor Dada'] },
] as const
const [green, red] = BOOKS
const isExtra = (name: string) => !(green.names as readonly string[]).includes(name)
const EXTRA = red.names.filter(isExtra)

const found = ref(new Set<string>())
const finished = ref(false)
const message = ref('Tap the names that are only in the red one.')
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))

const progress = computed(() => found.value.size / EXTRA.length)

function check(name: string) {
  if (finished.value || found.value.has(name)) return
  if (!isExtra(name)) {
    message.value = `${name} is in both books.`
    return sfx.miss()
  }
  found.value = new Set(found.value).add(name)
  message.value = `${name} paid, and nobody was told.`
  sfx.found(found.value.size + 1)
  if (found.value.size === EXTRA.length) finish()
}

function finish() {
  if (finished.value) return
  finished.value = true
  found.value = new Set(EXTRA)
  message.value = 'Sixty sets in one book. Seventy-five in the other.'
  sfx.sting()
  timer = setTimeout(() => emit('done'), 2600)
}
</script>

<template>
  <main class="flex h-dvh flex-col items-center justify-center gap-4 relative p-4 short:gap-2 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Two receipt books</h1>
      <p class="mt-1 short:mt-0 short:text-sm short:leading-tight" aria-live="polite">{{ message }}</p>
    </div>
    <div
      class="grid aspect-video w-[min(60rem,100%,calc((100dvh-13rem)*16/9))] grid-cols-2 gap-[4%] rounded-[3px] border border-edge bg-cover p-[3%] max-sm:aspect-[4/5] max-sm:gap-2 max-sm:p-2 short:w-[calc((100dvh-8rem)*16/9)] short:p-[2%]"
      :style="{ backgroundImage: `url(${paintedRoom('closeup-table')})` }"
    >
      <section
        v-for="book in BOOKS"
        :key="book.title"
        class="flex min-h-0 flex-col border-t-[10px] bg-size-[100%_100%] px-[7%] pt-1 pb-2 text-[#1d2b3c] shadow-[6px_9px_0_#0007] short:border-t-4 short:pb-1"
        :class="book === red ? 'rotate-1' : '-rotate-1'"
        :style="{ backgroundImage: `url(${paintedRoom('paper')})`, borderColor: book.colour }"
      >
        <h2 class="font-title text-2xl font-bold max-sm:text-lg short:text-base short:leading-tight" :style="{ color: book.colour }">{{ book.title }}</h2>
        <ul class="flex min-h-0 flex-1 flex-col">
          <li v-for="name in book.names" :key="name" class="flex-1 border-b border-[#a9c0d8]">
            <button v-if="book === red" type="button" class="relative size-full cursor-pointer text-left font-title text-2xl italic max-sm:text-lg short:text-lg short:leading-none" :aria-pressed="found.has(name)" @click="check(name)">
              {{ name }}
              <span v-if="found.has(name)" class="absolute inset-x-[-5%] inset-y-0 animate-pop rounded-[50%] border-4 border-[#d8364f] short:border-2" />
            </button>
            <span v-else class="flex size-full items-center font-title text-2xl italic max-sm:text-lg short:text-lg short:leading-none">{{ name }}</span>
          </li>
        </ul>
        <p class="mt-1 text-right font-title text-2xl font-bold max-sm:text-lg short:mt-0 short:text-base" :class="{ 'animate-pop text-[#c22f3f]': finished }">Sets sold: {{ finished ? book.total : '...' }}</p>
      </section>
    </div>
    <div class="flex w-full max-w-xl items-center gap-4">
      <div class="h-3 flex-1 border border-edge bg-night"><div class="h-full bg-frost transition-[width]" :style="{ width: `${progress * 100}%` }" /></div>
      <!-- For anyone who cannot tap the names. -->
      <button type="button" class="btn" :disabled="finished" @click="finish">Compare for me</button>
    </div>
  </main>
</template>
