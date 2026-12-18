import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// The backend the dev server forwards API calls to. Dev-only: it never reaches the bundle.
const apiProxyTarget = process.env.API_PROXY_TARGET ?? 'http://localhost:8000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  server: {
    // Same-origin API in development, like in every deployed environment.
    // `/sanctum/csrf-cookie` lives outside `/api`, so it is proxied separately.
    proxy: {
      '/api': apiProxyTarget,
      '/sanctum': apiProxyTarget,
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
