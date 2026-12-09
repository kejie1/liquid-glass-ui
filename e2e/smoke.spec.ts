import { expect, test } from '@playwright/test'
import { collectErrors, expectMaterialTier, openStory } from './helpers'

test.describe('render', () => {
  const stories = [
    'controls-button--variants',
    'navigation-navigationbar--large-title',
    'navigation-tabbar--floating',
    'content-list--settings',
    'controls-slider--states', // no glass surface: errors only
    'overlays-popover-tail--sides',
    'overview-accent-colors--board',
    'controls-input--types',
  ]
  for (const id of stories) {
    for (const theme of ['light', 'dark'] as const) {
      test(`${id} (${theme})`, async ({ page }, { project }) => {
        const errors = collectErrors(page)
        await openStory(page, id, theme)
        if (!id.startsWith('controls-slider')) await expectMaterialTier(page, project.name)
        expect(errors).toEqual([])
      })
    }
  }
})

test.describe('interactions', () => {
  test('Button responds to clicks and keyboard focus', async ({ page }) => {
    const errors = collectErrors(page)
    await openStory(page, 'controls-button--glass')
    const button = page.getByRole('button').first()
    await button.click()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Shift+Tab')
    await expect(button).toBeFocused()
    expect(errors).toEqual([])
  })

  test('Select opens, picks an option and closes', async ({ page }, { project }) => {
    const errors = collectErrors(page)
    await openStory(page, 'controls-select--closed')
    const trigger = page.getByRole('combobox', { name: 'Fruit' })
    await trigger.click()
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    await expectMaterialTier(page, project.name)
    const option = listbox.getByRole('option').nth(1)
    const label = (await option.innerText()).trim()
    await option.click()
    await expect(listbox).toBeHidden()
    await expect(trigger).toContainText(label)
    expect(errors).toEqual([])
  })

  test('MultiSelect toggles options and closes on Escape', async ({ page }, { project }) => {
    const errors = collectErrors(page)
    await openStory(page, 'forms-multiselect--default')
    // Open from the keyboard: the trigger is covered by removable chips.
    await page.getByRole('combobox', { name: 'Fruit' }).focus()
    await page.keyboard.press('ArrowDown')
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    await expectMaterialTier(page, project.name)
    const name = (await listbox.getByRole('option', { selected: false }).first().innerText()).trim()
    const option = listbox.getByRole('option', { name, exact: true })
    await option.click()
    await expect(option).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Escape')
    await expect(listbox).toBeHidden()
    expect(errors).toEqual([])
  })

  test('Popover opens with a tail and closes on Escape', async ({ page }, { project }) => {
    const errors = collectErrors(page)
    await openStory(page, 'overlays-popover--closed')
    await page.getByRole('button', { name: 'Display' }).click()
    const tail = page.locator('.liqui-glass--tail')
    await expect(tail).toBeVisible()
    await expectMaterialTier(page, project.name)
    // The tail outline is a clip-path: path(...) — it must survive in every engine.
    const clip = await tail.evaluate((el) => {
      const layer = [el, ...el.querySelectorAll<HTMLElement>('*')].find((n) =>
        getComputedStyle(n).clipPath.startsWith('path('),
      )
      return layer ? getComputedStyle(layer).clipPath.slice(0, 5) : 'none'
    })
    expect(clip).toBe('path(')
    await page.keyboard.press('Escape')
    await expect(tail).toBeHidden()
    expect(errors).toEqual([])
  })

  test('Dialog (alert) opens and closes', async ({ page }, { project }) => {
    const errors = collectErrors(page)
    await openStory(page, 'overlays-dialog--alert')
    await page.getByRole('button', { name: 'Delete Waypoint' }).click()
    const dialog = page.getByRole('dialog', { name: 'Delete Waypoint?' })
    await expect(dialog).toBeVisible()
    await expectMaterialTier(page, project.name)
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    expect(errors).toEqual([])
  })

  test('Sheet opens and closes', async ({ page }, { project }) => {
    const errors = collectErrors(page)
    await openStory(page, 'overlays-sheet--closed')
    await page.getByRole('button', { name: 'Filters' }).click()
    const sheet = page.getByRole('dialog')
    await expect(sheet).toBeVisible()
    await expectMaterialTier(page, project.name)
    await page.keyboard.press('Escape')
    await expect(sheet).toBeHidden()
    expect(errors).toEqual([])
  })

  test('Toast appears and can be dismissed', async ({ page }) => {
    const errors = collectErrors(page)
    await openStory(page, 'overlays-toast--imperative')
    await page.getByRole('button', { name: 'Plain' }).click()
    const toast = page.getByText('Offline maps downloaded', { exact: true })
    await expect(toast).toBeVisible()
    await page.getByRole('button', { name: 'Dismiss all' }).click()
    await expect(toast).toBeHidden()
    expect(errors).toEqual([])
  })

  test('TabBar switches tabs', async ({ page }) => {
    const errors = collectErrors(page)
    await openStory(page, 'navigation-tabbar--floating')
    const tab = page.getByRole('tab', { name: 'Library' })
    await tab.click()
    await expect(tab).toHaveAttribute('aria-selected', 'true')
    expect(errors).toEqual([])
  })

  test('Slider moves with the keyboard', async ({ page }) => {
    const errors = collectErrors(page)
    await openStory(page, 'controls-slider--default')
    const thumb = page.getByRole('slider').first()
    const before = Number(await thumb.getAttribute('aria-valuenow'))
    await thumb.focus()
    await page.keyboard.press('ArrowRight')
    await expect
      .poll(async () => Number(await thumb.getAttribute('aria-valuenow')))
      .toBeGreaterThan(before)
    expect(errors).toEqual([])
  })
})
