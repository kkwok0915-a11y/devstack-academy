import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // All lessons are part of the site, so it is a little larger than Vite's usual limit.
  build: { chunkSizeWarningLimit: 800 },
})
