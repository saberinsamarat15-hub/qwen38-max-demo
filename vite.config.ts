import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    allowedHosts: ['.preview.us1.vorflux.com'],
    port: 4173,
    strictPort: true,
  },
  preview: {
    host: '0.0.0.0',
    allowedHosts: ['.preview.us1.vorflux.com'],
    port: 4173,
    strictPort: true,
  },
})
