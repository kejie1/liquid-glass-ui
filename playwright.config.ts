import { defineConfig, devices } from '@playwright/test'

/**
 * Cross-browser smoke tests against the static Storybook build.
 *
 *   npm run test:browsers        # build Storybook, then smoke-test Chromium + WebKit + Firefox
 *   npm run test:browsers:shots  # light/dark screenshots per browser into browser-shots/
 *
 * First run: `npx playwright install chromium webkit firefox`. To reuse an installed
 * Chrome instead of downloading Chromium, set PW_CHROMIUM_CHANNEL=chrome.
 */
const PORT = Number(process.env.LG_SB_PORT ?? 6007)
const viewport = { width: 900, height: 720 }

export default defineConfig({
  testDir: './e2e',
  testIgnore: ['**/shots.spec.ts', '**/visual.spec.ts'],
  outputDir: 'test-results/browsers',
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  // One retry: headless Firefox on Windows occasionally loses its content process under
  // parallel load (not reproducible serially). Retried tests still show up as flaky.
  retries: 1,
  reporter: process.env.CI
    ? [['github'], ['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]]
    : [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport,
        deviceScaleFactor: 2,
        channel: process.env.PW_CHROMIUM_CHANNEL || undefined,
      },
    },
    // Chromium with a Safari user agent: the engine still paints backdrop-filter, but the
    // library picks the Safari tier — the closest headless stand-in for how real Safari looks
    // (headless WebKit and Firefox builds do not composite backdrop blur in screenshots).
    {
      name: 'chromium-safari-tier',
      use: {
        ...devices['Desktop Chrome'],
        userAgent: devices['Desktop Safari'].userAgent,
        viewport,
        deviceScaleFactor: 2,
        channel: process.env.PW_CHROMIUM_CHANNEL || undefined,
      },
    },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport, deviceScaleFactor: 2 } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport, deviceScaleFactor: 2 } },
  ],
  webServer: {
    command: `node scripts/serve-static.mjs storybook-static ${PORT}`,
    url: `http://127.0.0.1:${PORT}/index.json`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
})
