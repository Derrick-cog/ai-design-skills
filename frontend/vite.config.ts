import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The account-service API runs on :8080. Proxying /api through the dev server
// keeps the browser on a single origin, so no CORS request is ever made.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
