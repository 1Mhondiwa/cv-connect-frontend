import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.jsx'],
    include: ['tests/**/*.{test,spec}.{js,jsx}'],
    globals: true,
    // Loading the PDF writer takes a while on a busy machine
    testTimeout: 15_000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'tests/',
        '*.config.js',
        '*.config.ts',
        '*.d.ts',
        'public/',
        'dist/',
      ],
    },
  },
})