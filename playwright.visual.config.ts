import { defineConfig, devices } from '@playwright/test'

/**
 * Visual regression: pixel-compare the Storybook stories against committed baselines.
 *
 *   npm run test:visual          # build Storybook, compare against e2e/__screenshots__
 *   npm run test:visual:update   # build Storybook, rewrite the baselines
 *
 * Chromium only. WebKit and Firefox headless builds do not composite backdrop blur, so their
 * screenshots would show a different (see-through) material; they are covered by the smoke tests.
 *
 * Baselines are Linux baselines (the same OS as CI): generate them on Linux, in WSL, or in the
 * official Playwright Docker image — see "视觉回归测试" in CONTRIBUTING.md. The tests skip elsewhere.
 */
const PORT = Number(process.env.LG_VR_PORT ?? 6008)

export default defineConfig({
  testDir: './e2e',
  testMatch: ['visual.spec.ts'],
  outputDir: 'test-results/visual',
  // No platform/browser suffix: there is one set of baselines, and it is the Linux one.
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
  timeout: 45_000,
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  // A screenshot test that only passes on a second try is hiding non-determinism: no retries.
  retries: 0,
  reporter: process.env.CI
    ? [['github'], ['list'], ['html', { open: 'never', outputFolder: 'playwright-report/visual' }]]
    : [['list']],
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
      // Per-pixel colour tolerance (0..1), and how many pixels may differ beyond it. An absolute
      // count, not a ratio: a control is a tiny part of a 900x720 frame, so a ratio would let a
      // 2px change in a slider track through. This absorbs anti-aliasing noise on glass edges.
      threshold: 0.15,
      maxDiffPixels: 80,
    },
  },
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'visual',
      use: {
        ...devices['Desktop Chrome'],
        channel: undefined,
        viewport: { width: 900, height: 720 },
        deviceScaleFactor: 1,
        reducedMotion: 'reduce',
        // Text on an opaque surface is drawn with LCD (sub-pixel) anti-aliasing when fontconfig
        // says so — a CI runner does, a minimal container or dev box often doesn't. Force grayscale.
        launchOptions: { args: ['--disable-lcd-text', '--font-render-hinting=none'] },
      },
    },
  ],
  webServer: {
    command: `node scripts/serve-static.mjs storybook-static ${PORT}`,
    url: `http://127.0.0.1:${PORT}/index.json`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
})
