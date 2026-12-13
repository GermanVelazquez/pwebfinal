import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En desarrollo, Vite reenvía estas rutas al backend; en Vercel lo hace vercel.json
const backend = 'http://localhost:4000'

export default defineConfig({
  plugins: [
    react(),
  ],
  server: {
    proxy: {
      '/api': backend,
      '/auth': backend,
      '/properties': backend,
      '/filtros': backend,
      '/reservation': backend,
    },
  },
})
