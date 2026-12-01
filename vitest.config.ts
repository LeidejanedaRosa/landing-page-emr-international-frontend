/// <reference types="vitest" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
    // Limite para declarar um teste travado, não medida de desempenho (essa é do Lighthouse).
    // Teste acima de 1 s aparece destacado no relatório, sem falhar. Ver docs/DECISIONS.md.
    testTimeout: 10_000,
    slowTestThreshold: 1000,
    exclude: ['**/node_modules/**', '**/dist/**', '**/tests/**'],
    coverage: {
      reporter: ['text', 'json', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'src/test/',
        'src/**/*.test.{ts,tsx}',
        'src/**/*.spec.{ts,tsx}',
        'src/vite-env.d.ts',
        'dist/',
        'coverage/',
      ],
      thresholds: {
        branches: 80,
        functions: 80,
        lines: 80,
        statements: 80,
      },
    },
  },
})
