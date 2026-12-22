import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: { rollupOptions: { input: ['index.html', 'lab.html', 'study.html', 'founder.html', 'journey.html', 'evidence.html', '404.html'] } },
})
