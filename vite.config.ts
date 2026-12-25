import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // three.js and Rapier are larger than the default warning; scripts/check-size.mjs guards the real budgets.
  build: { manifest: true, chunkSizeWarningLimit: 4500 },
  test: { environment: 'node', include: ['test/**/*.test.ts'], testTimeout: 20_000 },
})
