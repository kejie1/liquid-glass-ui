import { expect, type Locator, type Page } from '@playwright/test'
import { collectErrors, openStory, test } from './helpers'

// Everything that floats uses the --lg-z-* scale, and nothing above an overlay's layer traps it.
// Before, the toast viewport stayed where <Toaster /> was rendered: in a stage with its own
// stacking context it sat under a dialog's scrim (blurred and unclickable), and every overlay
// (z-index 40 to 70) went under an app header with a z-index of 100.

/** Is the element the topmost thing at its own centre? (`elementFromPoint` skips pointer-events: none.) */
const onTop = (target: Locator) =>
  target.evaluate((el) => {
    const r = el.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1)
    const hit = document.elementFromPoint(x, y)
    return !!hit && el.contains(hit)
  })

const z = (target: Locator) => target.evaluate((el) => Number(getComputedStyle(el).zIndex))

/** An app's own chrome: a fixed header over the top of the page, above its content. */
const addAppHeader = (page: Page, zIndex: number) =>
  page.evaluate((zIndex) => {
    const header = document.createElement('header')
    header.id = 'app-header'
    header.textContent = 'App header'
    header.style.cssText = `position:fixed;top:0;left:0;right:0;height:140px;z-index:${zIndex};background:#ff2d55;pointer-events:auto`
    document.body.appendChild(header)
  }, zIndex)

test.describe('layering', () => {
  test('a toast raised over an open dialog is on top of it, clickable, and keeps the dialog open', async ({
    page,
  }) => {
    const errors = collectErrors(page)
    await openStory(page, 'overlays-toast--over-dialog')
    const dialog = page.getByRole('dialog', { name: 'Edit trip' })
    await expect(dialog).toBeVisible()
    await page.getByRole('button', { name: 'Show toast' }).click()
    const toast = page.locator('.lg-toast-panel')
    await expect(toast).toBeVisible()
    await page.waitForTimeout(600) // the drop-in animation
    expect(await onTop(toast)).toBe(true)
    // The Toast viewport is not inside any element with a stacking context of its own.
    expect(
      await page.evaluate(() => document.querySelector('.lg-toast-viewport')!.closest('.lg-stage')),
    ).toBeNull()
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(dialog).toBeVisible()
    expect(errors).toEqual([])
  })

  test('a toast sits above an app header, a dialog scrim above it too', async ({ page }) => {
    await openStory(page, 'overlays-toast--over-dialog')
    await addAppHeader(page, 1000)
    await page.getByRole('button', { name: 'Show toast' }).click()
    const toast = page.locator('.lg-toast-panel')
    await expect(toast).toBeVisible()
    await page.waitForTimeout(600)
    expect(await onTop(toast)).toBe(true)
    const header = page.locator('#app-header')
    expect(await onTop(header)).toBe(false) // the scrim covers the app
    expect(await z(page.locator('.lg-overlay'))).toBeGreaterThan(1000)
  })

  const NESTED: [name: string, open: (page: Page) => Promise<void>, overlay: string][] = [
    ['Select', (p) => p.getByRole('combobox', { name: 'Fruit' }).click(), '.lg-select-content'],
    ['Popover', (p) => p.getByRole('button', { name: 'Popover' }).click(), '.lg-popover'],
    [
      'DropdownMenu',
      (p) => p.getByRole('button', { name: 'Menu', exact: true }).click(),
      '.lg-menu-popup',
    ],
    ['Tooltip', (p) => p.getByRole('button', { name: 'Hold' }).hover(), '.lg-tooltip'],
    [
      'DatePicker',
      (p) =>
        p
          .getByRole('combobox', { name: 'Date' })
          .or(p.getByRole('button', { name: 'Date' }))
          .first()
          .click(),
      '.lg-datepicker-popover',
    ],
  ]
  for (const [name, open, selector] of NESTED) {
    test(`${name} opened inside a dialog is above the dialog`, async ({ page }) => {
      await openStory(page, 'overlays-dialog--with-overlays')
      await expect(page.getByRole('dialog', { name: 'Trip options' })).toBeVisible()
      await page.waitForTimeout(500)
      await open(page)
      const overlay = page.locator(selector).first()
      await expect(overlay).toBeVisible()
      await page.waitForTimeout(500)
      const wrapperOrSelf = overlay.locator(
        'xpath=ancestor-or-self::*[@data-radix-popper-content-wrapper]',
      )
      const layer = (await wrapperOrSelf.count()) ? wrapperOrSelf.first() : overlay
      expect(await z(layer)).toBeGreaterThan(await z(page.locator('.lg-dialog')))
      expect(await onTop(overlay.locator('.lg-content, .lg-select-item, *').first())).toBe(true)
    })
  }

  test('the scale: scrim < modal < popover < toast < tooltip, and every layer uses it', async ({
    page,
  }) => {
    await openStory(page, 'overlays-toast--over-dialog')
    await page.getByRole('button', { name: 'Show toast' }).click()
    await expect(page.locator('.lg-toast-panel')).toBeVisible()
    const scale = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement)
      return ['scrim', 'modal', 'popover', 'toast', 'tooltip'].map((t) =>
        Number(root.getPropertyValue(`--lg-z-${t}`)),
      )
    })
    expect(scale.every((n) => n > 0)).toBe(true)
    expect([...scale].sort((a, b) => a - b)).toEqual(scale)
    expect(await z(page.locator('.lg-overlay'))).toBe(scale[0])
    expect(await z(page.locator('.lg-dialog'))).toBe(scale[1])
    expect(await z(page.locator('.lg-toast-viewport'))).toBe(scale[3])
  })

  test('--lg-z-toast on :root moves the toast above an app layer that is higher still', async ({
    page,
  }) => {
    await openStory(page, 'overlays-toast--imperative')
    await addAppHeader(page, 4000)
    await page.getByRole('button', { name: 'Plain' }).click()
    const toast = page.locator('.lg-toast-panel')
    await expect(toast).toBeVisible()
    await page.waitForTimeout(600)
    expect(await onTop(toast)).toBe(false)
    await page.addStyleTag({ content: ':root { --lg-z-toast: 5000 }' })
    expect(await onTop(toast)).toBe(true)
  })
})
