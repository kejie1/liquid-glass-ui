import { expect } from '@playwright/test'
import { openStory, test } from './helpers'

// Every floating panel ends up with the panel material: 28px of blur, saturate 1.5 and the dense
// panel tint, like a Card, and nothing above it starts a new backdrop root (an ancestor with
// opacity, a filter, a backdrop-filter, a mask or a clip-path would leave the blur sampling an
// empty layer). The Toast and the TimePicker once looked thinner than a Card: the panel blur was
// 20px and the tint let a busy page through.
const PANELS: [story: string, open?: string][] = [
  ['overlays-toast--stack'],
  ['forms-timepicker--open'],
  ['forms-datepicker--open'],
  ['forms-datepicker--with-time-open'],
  ['overlays-popover--open'],
  ['overlays-previewcard--open'],
  ['controls-select--open'],
  ['forms-combobox--open'],
  ['forms-multiselect--open'],
  ['overlays-dropdownmenu--open'],
  ['overlays-contextmenu--open'],
  ['navigation-menubar--open'],
  ['navigation-navigationmenu--open'],
  ['overlays-dialog--alert-open'],
  ['overlays-dialog--sheet-open'],
  ['overlays-sheet--open'],
  ['overlays-drawer--right'],
  ['overlays-actionsheet--open'],
]

test.describe('floating panels', () => {
  for (const [story] of PANELS) {
    for (const theme of ['light', 'dark'] as const) {
      test(`${story} (${theme}) has the panel material`, async ({ page }, { project }) => {
        test.skip(project.name !== 'chromium', 'computed backdrop values are Chromium-specific')
        await openStory(page, story, theme)
        const panels = page.locator(".lg-surface[data-elevation='float'][data-material='thick']")
        await expect.poll(() => panels.count()).toBeGreaterThan(0)
        await page.waitForTimeout(600) // open animations (opacity, scale) settle
        const found = await panels.evaluateAll((els) =>
          els.map((el) => {
            const backdrop = el.querySelector(':scope > .liqui-glass__backdrop')
            const tint = getComputedStyle(el).getPropertyValue('--lq-tint').trim()
            const roots: string[] = []
            for (
              let a = el.parentElement;
              a && a !== document.documentElement;
              a = a.parentElement
            ) {
              const s = getComputedStyle(a)
              if (
                Number(s.opacity) < 1 ||
                s.filter !== 'none' ||
                (s.backdropFilter && s.backdropFilter !== 'none') ||
                (s.maskImage && s.maskImage !== 'none') ||
                s.clipPath !== 'none'
              )
                roots.push(`${a.tagName.toLowerCase()}.${String(a.className).split(' ')[0]}`)
            }
            return {
              filter: backdrop ? getComputedStyle(backdrop).backdropFilter : 'none',
              tint,
              roots,
            }
          }),
        )
        for (const panel of found) {
          expect(panel.filter).toBe('blur(28.08px) saturate(1.5)')
          // #rrggbbaa from the computed custom property: alpha at least 0.9.
          const hex = /^#[0-9a-f]{8}$/i.test(panel.tint)
            ? parseInt(panel.tint.slice(7), 16) / 255
            : NaN
          expect(hex, `tint ${panel.tint}`).toBeGreaterThanOrEqual(0.9)
          expect(panel.roots).toEqual([])
        }
      })
    }
  }
})
