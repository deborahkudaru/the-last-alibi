import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  // Works at the top of a site and in a folder, as on GitHub Pages.
  base: './',
  // Phaser alone is over the default warning limit. It is loaded separately from the UI.
  build: { chunkSizeWarningLimit: 1600 },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
})
