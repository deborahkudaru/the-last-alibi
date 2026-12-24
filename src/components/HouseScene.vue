<script setup lang="ts">
defineProps<{ lights: boolean; dawn?: boolean }>()
</script>

<template>
  <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" class="absolute inset-0 size-full" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0e121d" /><stop offset=".55" stop-color="#37455f" /><stop offset="1" stop-color="#5f77a0" /></linearGradient>
      <linearGradient id="fog" x2="0" y2="1"><stop stop-color="#6a87b5" stop-opacity="0" /><stop offset=".5" stop-color="#6a87b5" stop-opacity=".5" /><stop offset="1" stop-color="#6a87b5" stop-opacity="0" /></linearGradient>
      <linearGradient id="morning" x2="0" y2="1"><stop stop-color="#5f8fc4" /><stop offset=".45" stop-color="#b9d6ee" /><stop offset=".72" stop-color="#f3e3dc" /></linearGradient>
      <radialGradient id="window-glow"><stop stop-color="#99ccff" stop-opacity=".75" /><stop offset="1" stop-color="#99ccff" stop-opacity="0" /></radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)" />
    <circle cx="1010" cy="150" r="46" fill="#96caff" opacity=".5" /><circle cx="1010" cy="150" r="90" fill="#96caff" opacity=".12" />
    <g class="transition-opacity duration-[2500ms]" :opacity="dawn ? 1 : 0"><rect width="1280" height="720" fill="url(#morning)" /><circle cx="640" cy="372" r="150" fill="#fff" opacity=".35" /><circle cx="640" cy="372" r="64" fill="#fff8f0" /></g>
    <path d="M0 470q60-90 130-84 30-70 96-52 70 20 92 84 80-50 150 10 60 40 120 42V720H0zM760 470q50-60 110-52 40-90 120-84 80 0 104 74 90-30 186 40v272H760z" fill="#293246" />
    <rect x="-300" y="330" width="1900" height="190" fill="url(#fog)" class="animate-drift" />
    <g fill="#0f121d">
      <path d="M300 570V420h680v150z" /><path d="M262 424l96-92h564l96 92z" fill="#0a0c15" /><path d="M560 336l80-60 80 60z" fill="#0a0c15" />
      <path d="M0 566h1280v154H0z" fill="#090b14" />
      <path d="M118 580c6-90-6-150 4-220h14c-4 80 4 140 6 220zM128 370q-80-50-112 14 60-24 112-14zM128 370q80-60 122 0-64-16-122 0zM128 370q-60-90-96-60 60 4 96 60zM128 370q40-90 90-74-50 14-90 74z" fill="#070911" />
      <path d="M588 570V452h104v118z" fill="#06080f" />
    </g>
    <g :opacity="lights ? 1 : 0" class="transition-opacity duration-300">
      <ellipse v-for="x in [410, 510, 770, 870]" :key="x" :cx="x" cy="482" rx="100" ry="90" fill="url(#window-glow)" />
      <path v-for="x in [380, 480, 740, 840]" :key="x" :d="`M${x} 450h60v64h-60z`" fill="#9ed4ff" />
      <path v-for="x in [380, 480, 740, 840]" :key="x" :d="`M${x + 20} 450v64M${x + 40} 450v64M${x} 482h60`" stroke="#242d40" stroke-width="4" />
      <path d="M846 514v-34q12-22 24 0v34z" fill="#141926" />
    </g>
    <rect x="-300" y="470" width="1900" height="230" fill="url(#fog)" class="animate-drift [animation-direction:alternate-reverse] [animation-duration:26s]" />
  </svg>
</template>
