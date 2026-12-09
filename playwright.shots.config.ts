import { defineConfig } from '@playwright/test'
import base from './playwright.config'

/** Screenshot pass: `npm run test:browsers:shots` (expects a fresh storybook-static). */
export default defineConfig({
  ...base,
  testIgnore: [],
  testMatch: ['shots.spec.ts'],
  retries: 0,
})
