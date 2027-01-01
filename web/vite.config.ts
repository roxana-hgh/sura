import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { appleSplash } from './apple-splash.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), appleSplash()],
  server: {
    // The API only accepts this origin (BETTER_AUTH_URL), so never switch ports.
    port: 5173,
    strictPort: true,
    // Same origin for the browser: no CORS, and the session cookie just works.
    proxy: { '/api': 'http://localhost:3000' },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
