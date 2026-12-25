import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ command }) => ({
  plugins: [vue(), tailwindcss()],
  // Works at the top of a site and in a folder, as on GitHub Pages.
  base: './',
  resolve: {
    alias: command === 'build' ? [{ find: /^phaser$/, replacement: fileURLToPath(new URL('src/game/engine.cjs', import.meta.url)) }] : [],
  },
  build: {
    // Phaser is over the default warning limit. It is loaded separately from the UI.
    chunkSizeWarningLimit: 1100,
    rolldownOptions: {
      transform: {
        // Phaser's own build switches.
        define: {
          'typeof CANVAS_RENDERER': 'true',
          'typeof WEBGL_RENDERER': 'true',
          'typeof WEBGL_DEBUG': 'false',
          'typeof FEATURE_SOUND': 'false',
          'typeof PLUGIN_CAMERA3D': 'false',
          'typeof PLUGIN_FBINSTANT': 'false',
        },
      },
    },
  },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
}))
