import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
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
