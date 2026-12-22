import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: { rollupOptions: { input: ['index.html', 'study.html', 'journey.html', 'evidence.html'] } },
})
