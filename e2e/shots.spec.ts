import { test } from '@playwright/test'
import { openStory } from './helpers'

// Visual review only (no pixel diffing): npm run test:browsers:shots

const stories = [
  'controls-button--variants',
  'controls-select--open',
  'forms-multiselect--open',
  'overlays-popover--open',
  'overlays-dialog--alert-open',
  'overlays-sheet--open',
  'overlays-toast--stack',
  'navigation-navigationbar--large-title',
  'navigation-tabbar--floating',
  'content-list--settings',
  'controls-slider--states',
  'overview-accent-colors--board',
  'controls-input--types',
]

for (const id of stories) {
  for (const theme of ['light', 'dark'] as const) {
    test(`${id} (${theme})`, async ({ page }, info) => {
      await openStory(page, id, theme)
      // Let enter animations and the tier upgrade settle.
      await page.waitForTimeout(900)
      await page.screenshot({ path: `browser-shots/${info.project.name}/${id}--${theme}.png` })
    })
  }
}
