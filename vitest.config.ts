import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
    // jsdom + the stylesheet is slow when the machine is busy; avoid false timeouts.
    testTimeout: 20000,
    hookTimeout: 20000,
  },
})
