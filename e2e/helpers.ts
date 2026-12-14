import { test as base, expect, type Page } from '@playwright/test'

/**
 * The stories use the real date (the DatePicker stories show this month), so every browser test
 * pins the page's clock to noon on 2026-12-09, local time: the screenshots and the dates the
 * tests look for stay the same every day. Timers and animations keep running.
 */
export const STORY_NOW = new Date(2026, 11, 9, 12)
export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.clock.setFixedTime(STORY_NOW)
    await provide(page)
  },
})

export type Theme = 'light' | 'dark'
export type Tier = 'refract' | 'copy' | 'frost' | 'clear' | 'solid'

export const storyUrl = (id: string, theme: Theme = 'light') =>
  `/iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`

/** Collects uncaught exceptions and console errors for the lifetime of the page. */
export function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() !== 'error') return
    const text = m.text()
    // The static server has no favicon; that 404 is not ours.
    if (/favicon/i.test(text) || /Failed to load resource.*404/.test(text)) return
    errors.push(`console: ${text}`)
  })
  return errors
}

export async function openStory(page: Page, id: string, theme: Theme = 'light') {
  await page.goto(storyUrl(id, theme))
  await page.waitForFunction(() => {
    const root = document.querySelector('#storybook-root')
    return !!root && root.childElementCount > 0
  })
  if (theme === 'dark') await expect(page.locator('html')).toHaveClass(/\bdark\b/)
  await page.evaluate(() => document.fonts.ready)
}

/** Rendering tier of every glass surface on the page (`liqui-glass--<tier>`). */
export function glassTiers(page: Page) {
  return page.$$eval('.liqui-glass', (els) =>
    els
      .map((el) => {
        const cls = [...el.classList].find((c) =>
          /^liqui-glass--(refract|copy|frost|clear)$/.test(c),
        )
        return cls?.slice('liqui-glass--'.length)
      })
      .filter(Boolean),
  ) as Promise<Tier[]>
}

/**
 * Chromium renders SVG refraction; WebKit and Firefox must never pick that tier
 * (their backdrop-filter drops url() filters) and fall back to frost — or to the
 * copied-backdrop tier when the surface sits on a <LiquiBackdrop>.
 */
export async function expectMaterialTier(page: Page, project: string) {
  await expect.poll(async () => (await glassTiers(page)).length).toBeGreaterThan(0)
  if (project === 'chromium') {
    await expect.poll(async () => (await glassTiers(page)).includes('refract')).toBe(true)
  } else {
    // Give the post-mount upgrade effect a chance to run before asserting.
    await page.waitForTimeout(150)
    const tiers = await glassTiers(page)
    expect(tiers).not.toContain('refract')
    expect(tiers.every((t) => t === 'frost' || t === 'copy' || t === 'clear')).toBe(true)
  }
}
