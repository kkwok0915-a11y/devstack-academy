import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { downloadsPlugin } from './tools/downloads-plugin.js'
import { framePlugin } from './tools/frame-plugin.js'
import { offlinePlugin } from './tools/offline-plugin.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), framePlugin(), downloadsPlugin(), offlinePlugin()],
  // All lessons are part of the site: about 1 MB, or 370 KB on its way through the network.
  build: { chunkSizeWarningLimit: 1200 },
})
