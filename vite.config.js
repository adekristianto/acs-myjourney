import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const BUILD = `${new Date().toISOString().slice(0, 10)}${process.env.VERCEL_GIT_COMMIT_SHA ? '-' + process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7) : ''}`

export default defineConfig({
  define: { __BUILD__: JSON.stringify(BUILD) },
  plugins: [
    react(),
    tailwindcss(),
  ],
})