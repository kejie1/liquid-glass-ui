import { expect, test } from '@playwright/test'
import { collectErrors, openStory } from './helpers'

/**
 * The accent tokens are pure CSS (color-mix, relative colour, @supports tiers), so each engine
 * resolves them itself. Probe a few scopes and read back the painted colour.
 */
test('accent tokens resolve the same in every engine', async ({ page }) => {
  const errors = collectErrors(page)
  await openStory(page, 'overview-accent-colors--board')
  const colours = await page.evaluate(() => {
    const host = document.createElement('div')
    host.innerHTML = `
      <div data-accent="purple"><i data-probe="purple"></i></div>
      <div data-theme="dark" data-accent="purple"><i data-probe="purple-dark"></i></div>
      <div data-accent="custom" style="--lg-accent: #ff00aa"><i data-probe="custom"></i></div>
      <div data-accent="yellow"><i data-probe="on-yellow" data-on></i></div>
      <div data-accent="blue"><i data-probe="on-blue" data-on></i></div>
      <div data-accent="purple">
        <div class="lg-theme" data-accent="green" style="display: contents"><i data-probe="nested"></i></div>
      </div>`
    document.body.append(host)
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
    const out: Record<string, number[]> = {}
    for (const el of host.querySelectorAll<HTMLElement>('[data-probe]')) {
      el.style.color = el.hasAttribute('data-on') ? 'var(--lg-accent-on)' : 'var(--lg-accent-ui)'
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = getComputedStyle(el).color
      ctx.fillRect(0, 0, 1, 1)
      out[el.dataset.probe!] = [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)]
    }
    host.remove()
    return out
  })
  const expected: Record<string, number[]> = {
    purple: [175, 82, 222], // #af52de
    'purple-dark': [191, 90, 242], // #bf5af2
    custom: [255, 0, 170],
    'on-yellow': [0, 0, 0],
    'on-blue': [255, 255, 255],
    nested: [52, 199, 89], // #34c759
  }
  for (const [probe, rgb] of Object.entries(expected)) {
    const got = colours[probe]
    for (let i = 0; i < 3; i++)
      expect(Math.abs(got[i] - rgb[i]), `${probe}: ${got}`).toBeLessThanOrEqual(3)
  }
  expect(errors).toEqual([])
})

test('overlays follow the theme scope through the portal host', async ({ page }) => {
  const errors = collectErrors(page)
  await openStory(page, 'overview-accent-colors--overlays-follow-the-scope')
  await expect(page.locator('.lg-theme-host').first()).toBeAttached()
  expect(errors).toEqual([])
})
