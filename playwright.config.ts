/// <reference types="node" />
import { defineConfig, devices } from '@playwright/test'

const isCI = !!process.env.CI
// PLAYWRIGHT_BASE_URL aponta para um site já no ar (test:e2e:prod); aí não há servidor local.
const externalBaseURL = process.env.PLAYWRIGHT_BASE_URL
const baseURL = externalBaseURL || 'http://localhost:3000'

export default defineConfig({
  testDir: './tests',
  /*
   * performance.spec.ts measures Core Web Vitals and must run against a
   * production build on Chromium only — that is playwright.perf.config.ts
   * (`pnpm run test:e2e:perf`). Running it here (every browser)
   * produces meaningless, flaky timings.
   */
  testIgnore: '**/performance.spec.ts',
  fullyParallel: !isCI,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  // No CI, o reporter `github` anota a falha na linha do teste, dentro do PR.
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'html',
  timeout: 60 * 1000,
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    navigationTimeout: 30000,
    actionTimeout: 15000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],
  // No CI os testes rodam contra o build de produção (vite preview), que é o que vai ao ar.
  webServer: externalBaseURL
    ? undefined
    : {
        command: isCI ? 'pnpm run preview --strictPort' : 'pnpm run dev',
        url: baseURL,
        reuseExistingServer: !isCI,
        timeout: 120 * 1000,
      },
})
