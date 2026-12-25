<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { paintedRoom } from '../art/painted'
import { sfx } from '../audio/sound'

const emit = defineEmits<{ done: [] }>()

const PAGE = { w: 400, h: 470 }
const PAGES = [{ x: 50, y: 48 }, { x: 510, y: 48 }]

/** Flaws both pages share. Positions are measured from the corner of a page. */
const SHARED = [
  { name: 'A streak down the left side', hit: (x: number, _y: number) => Math.abs(x - 46) < 24, ring: { cx: 46, cy: 150, rx: 26, ry: 70 } },
  { name: 'A smudge near the bottom corner', hit: (x: number, y: number) => Math.hypot(x - 336, y - 408) < 44, ring: { cx: 336, cy: 408, rx: 44, ry: 34 } },
  { name: 'A line where the ink is missing', hit: (_x: number, y: number) => Math.abs(y - 246) < 22, ring: { cx: 220, cy: 246, rx: 160, ry: 20 } },
]

const found = ref(new Set<number>())
const finished = ref(false)
const message = ref('Three marks appear on both pages. Tap them.')
const progress = computed(() => found.value.size / SHARED.length)
let timer: ReturnType<typeof setTimeout> | undefined

function look(event: PointerEvent) {
  if (finished.value) return
  const box = (event.currentTarget as Element).getBoundingClientRect()
  const x = ((event.clientX - box.left) / box.width) * 960
  const y = ((event.clientY - box.top) / box.height) * 540
  const page = PAGES.find((p) => x >= p.x && x <= p.x + PAGE.w && y >= p.y && y <= p.y + PAGE.h)
  if (!page) return
  const mark = SHARED.findIndex((m, i) => !found.value.has(i) && m.hit(x - page.x, y - page.y))
  if (mark < 0) {
    message.value = 'That is not on both pages.'
    sfx.miss()
    return
  }
  found.value = new Set(found.value).add(mark)
  message.value = `${SHARED[mark]!.name}. It is on both.`
  sfx.found(found.value.size + 1)
  if (progress.value === 1) finish()
}

function finish() {
  if (finished.value) return
  finished.value = true
  found.value = new Set(SHARED.keys())
  message.value = 'The same printer made both pages.'
  sfx.hint()
  timer = setTimeout(() => emit('done'), 1900)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <main class="flex h-dvh flex-col items-center justify-center gap-4 relative p-4 short:gap-2 short:p-2">
    <div class="text-center max-sm:pt-10 short:flex short:min-h-11 short:w-full short:items-center short:gap-4 short:pr-52 short:pl-2 short:text-left">
      <h1 class="font-display text-4xl text-frost max-sm:text-3xl short:text-xl short:whitespace-nowrap">Which printer made this letter?</h1>
      <p class="mt-1 short:mt-0 short:text-sm short:leading-tight" aria-live="polite">{{ message }}</p>
    </div>
    <svg
      viewBox="0 0 960 540"
      class="w-[min(60rem,100%,calc((100dvh-13rem)*16/9))] cursor-pointer touch-manipulation rounded-[3px] border border-edge short:w-[calc((100dvh-6.5rem)*16/9)]"
      role="img"
      :aria-label="`Joshua's letter beside a test page from the printer. ${found.size} of ${SHARED.length} shared marks found.`"
      @pointerdown="look"
    >
      <defs>
        <linearGradient id="streak"><stop stop-color="#3a3632" stop-opacity="0" /><stop offset=".5" stop-color="#3a3632" stop-opacity=".55" /><stop offset="1" stop-color="#3a3632" stop-opacity="0" /></linearGradient>
        <g id="flaws">
          <path d="M39 0h14v470H39z" fill="url(#streak)" />
          <path d="M306 410q8-24 34-22 30 2 26 20-6 18-32 16-26 0-28-14z" fill="#3a3632" opacity=".45" /><path d="M318 414l50-10M316 404l44-10" stroke="#3a3632" stroke-width="4" opacity=".4" />
          <path d="M64 242h320v8H64z" fill="#eae1d5" />
        </g>
      </defs>
      <image :href="paintedRoom('closeup-table')" width="960" height="540" />
      <text x="250" y="32" text-anchor="middle" font-size="20" font-weight="bold" fill="#e8f1f9">Joshua's letter</text><text x="710" y="32" text-anchor="middle" font-size="20" font-weight="bold" fill="#e8f1f9">Printer test page</text>
      <g :transform="`translate(${PAGES[0]!.x} ${PAGES[0]!.y})`">
        <path d="M7 10h400v470H7z" fill="#000" opacity=".45" /><image :href="paintedRoom('paper')" width="400" height="470" preserveAspectRatio="none" /><path d="M0 156h400M200 0v470" stroke="#b9a996" stroke-width="2" />
        <g font-family="Courier New, monospace" font-weight="bold" font-size="25" fill="#1b2733"><text x="72" y="76">JOSHUA,</text><text x="72" y="130">YOUR PARENTS DID</text><text x="72" y="164">NOT DIE IN AN</text><text x="72" y="198">ACCIDENT.</text><text x="72" y="256">ASK YOUR UNCLE WHO</text><text x="72" y="290">WAS PAID TO SAY SO.</text><text x="72" y="346">ASK HIM TONIGHT.</text></g>
        <circle cx="330" cy="62" r="17" fill="#8d7a63" opacity=".3" /><circle cx="354" cy="90" r="8" fill="#8d7a63" opacity=".3" />
        <use href="#flaws" />
      </g>
      <g :transform="`translate(${PAGES[1]!.x} ${PAGES[1]!.y})`">
        <path d="M7 10h400v470H7z" fill="#000" opacity=".45" /><image :href="paintedRoom('paper')" width="400" height="470" preserveAspectRatio="none" />
        <g font-family="Courier New, monospace" font-size="20" fill="#1b2733"><text x="72" y="60" font-weight="bold">PRINTER TEST</text><text x="72" y="88">Tuesday, 14:02</text></g>
        <g fill="#1b2733"><path v-for="n in 8" :key="n" :d="`M${72 + (n - 1) * 38} 120h30v70h-30z`" :opacity="n / 8" /></g>
        <path d="M72 212h290v68H72z" fill="#4c7fae" /><path d="M72 300h290M72 314h290M72 328h290M72 342h290M72 356h290" stroke="#1b2733" stroke-width="3" />
        <circle cx="322" cy="70" r="32" fill="none" stroke="#9a7a5c" stroke-width="6" opacity=".5" /><path d="M10 14l26-6" stroke="#6b7c8b" stroke-width="5" />
        <use href="#flaws" />
      </g>
      <g v-for="(page, p) in PAGES" :key="p" :transform="`translate(${page.x} ${page.y})`">
        <ellipse v-for="i in found" :key="i" v-bind="SHARED[i]!.ring" fill="none" stroke="#d8364f" stroke-width="6" class="animate-rise" />
      </g>
    </svg>
    <div class="flex w-full max-w-xl items-center gap-4">
      <div class="h-3 flex-1 border border-edge bg-night"><div class="h-full bg-frost transition-[width]" :style="{ width: `${progress * 100}%` }" /></div>
      <!-- For anyone who cannot tap the marks. -->
      <button type="button" class="btn" :disabled="finished" @click="finish">Compare for me</button>
    </div>
  </main>
</template>
