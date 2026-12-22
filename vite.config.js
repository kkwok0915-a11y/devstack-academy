import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // All lessons are part of the site: about 1 MB, or 300 KB on its way through the network.
  build: { chunkSizeWarningLimit: 1200 },
})
