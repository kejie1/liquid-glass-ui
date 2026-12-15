import { expect } from '@playwright/test'
import { collectErrors, expectMaterialTier, openStory, test } from './helpers'

test.describe('render', () => {
  const stories = [
    'controls-button--variants',
    'navigation-navigationbar--large-title',
    'navigation-tabbar--floating',
    'content-list--settings', // switches only: no glass surface, errors only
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
        if (!/^controls-slider|^content-list/.test(id)) await expectMaterialTier(page, project.name)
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

  test('Dialog: an alert ignores clicks outside, a sheet closes on them', async ({ page }) => {
    const errors = collectErrors(page)
    await openStory(page, 'overlays-dialog--alert')
    await page.getByRole('button', { name: 'Delete Waypoint' }).click()
    const alert = page.getByRole('dialog', { name: 'Delete Waypoint?' })
    await expect(alert).toBeVisible()
    await page.mouse.click(8, 8)
    await page.waitForTimeout(300)
    await expect(alert).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(alert).toBeHidden()

    await openStory(page, 'overlays-dialog--sheet')
    await page.getByRole('button', { name: 'Edit trip' }).click()
    const sheet = page.getByRole('dialog', { name: 'Edit trip' })
    await expect(sheet).toBeVisible()
    await page.mouse.click(8, 8)
    await expect(sheet).toBeHidden()
    expect(errors).toEqual([])
  })

  test('Dialog Cancel closes it (alert and sheet)', async ({ page }) => {
    const errors = collectErrors(page)
    for (const [story, trigger, title] of [
      ['overlays-dialog--alert', 'Delete Waypoint', 'Delete Waypoint?'],
      ['overlays-dialog--sheet', 'Edit trip', 'Edit trip'],
    ]) {
      await openStory(page, story)
      await page.getByRole('button', { name: trigger }).click()
      const dialog = page.getByRole('dialog', { name: title })
      await expect(dialog).toBeVisible()
      await dialog.getByRole('button', { name: 'Cancel' }).click()
      await expect(dialog).toBeHidden()
    }
    expect(errors).toEqual([])
  })

  test('Story controls respond: Menubar checkboxes, List choice, Toolbar toggles', async ({
    page,
  }) => {
    const errors = collectErrors(page)
    await openStory(page, 'navigation-menubar--closed')
    const view = page.getByRole('menuitem', { name: 'View' })
    for (const [item, from, to] of [
      ['Sidebar', 'true', 'false'],
      ['Ruler', 'false', 'true'],
    ]) {
      await view.click()
      const box = page.getByRole('menuitemcheckbox', { name: item })
      await expect(box).toHaveAttribute('aria-checked', from)
      await box.click()
      await expect(box).toBeHidden()
      await view.click()
      await expect(page.getByRole('menuitemcheckbox', { name: item })).toHaveAttribute(
        'aria-checked',
        to,
      )
      await page.keyboard.press('Escape')
      await expect(page.getByRole('menu')).toHaveCount(0)
    }

    await openStory(page, 'content-list--settings')
    const dark = page.getByRole('button', { name: 'Dark' })
    await expect(dark).toHaveAttribute('aria-pressed', 'false')
    await dark.click()
    await expect(dark).toHaveAttribute('aria-pressed', 'true')
    await expect(dark.locator('.lg-list-check')).toHaveCount(1)
    await expect(
      page.getByRole('button', { name: 'Automatic' }).locator('.lg-list-check'),
    ).toHaveCount(0)

    await openStory(page, 'navigation-toolbar--floating')
    const italic = page.getByRole('button', { name: 'Italic' })
    await expect(italic).toHaveAttribute('aria-pressed', 'false')
    await italic.click()
    await expect(italic).toHaveAttribute('aria-pressed', 'true')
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

  test('Sheet and Drawer drag away, and spring back from a short drag', async ({ page }, {
    project,
  }) => {
    // Headless Firefox (Linux, no GPU) intermittently loses its content process while a
    // full-glass sheet animates away from a dragged position; not seen with glass lite / off or
    // under reduced motion. Covered there by the unit tests; check real Firefox by hand.
    test.skip(project.name === 'firefox', 'headless Firefox content-process crash')
    const errors = collectErrors(page)
    // A drag that starts while the panel is still sliding in is ignored, so wait for it.
    const settled = () =>
      page
        .locator('.lg-sheet')
        .evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
    const drag = async (selector: string, dx: number, dy: number, rest = 0) => {
      await settled()
      const box = (await page.locator(selector).first().boundingBox())!
      const x = box.x + box.width / 2
      const y = box.y + Math.min(12, box.height / 2)
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + dx, y + dy, { steps: 12 })
      if (rest) await page.waitForTimeout(rest)
      await page.mouse.up()
    }
    await openStory(page, 'overlays-sheet--drag-to-dismiss')
    const sheet = page.getByRole('dialog')
    await expect(sheet).toBeVisible()
    await drag('.lg-sheet-grabber', 0, 40, 200)
    await page.waitForTimeout(500)
    await expect(sheet).toBeVisible()
    await drag('.lg-sheet-grabber', 0, 260)
    await expect(sheet).toBeHidden()

    await openStory(page, 'overlays-drawer--left')
    const drawer = page.getByRole('dialog')
    await expect(drawer).toBeVisible()
    await drag('.lg-sheet', -240, 0)
    await expect(drawer).toBeHidden()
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

  // The held lens belongs to the knob under the pointer: pressing one knob of a range slider
  // must leave the other one a plain white capsule.
  test('Range slider swells only the knob being held', async ({ page }) => {
    const errors = collectErrors(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openStory(page, 'controls-slider--states')
    const low = page.getByRole('slider', { name: '最低价' })
    const high = page.getByRole('slider', { name: '最高价' })
    const transform = (l: typeof low) => l.evaluate((el) => getComputedStyle(el).transform)
    const box = (await low.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await expect.poll(() => transform(low)).not.toBe('none')
    expect(await transform(high)).toBe('none')
    await page.mouse.up()
    await expect.poll(() => transform(low)).toBe('none')
    expect(errors).toEqual([])
  })

  // iOS: a white knob at rest (never the track's colour showing through), a larger clear lens
  // while pressed.
  test('Switch knob is white at rest and swells into a lens while pressed', async ({ page }) => {
    const errors = collectErrors(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openStory(page, 'controls-switch--on')
    const sw = page.getByRole('switch')
    const thumb = sw.locator('.lg-switch-thumb')
    const look = () =>
      thumb.evaluate((el) => {
        const cs = getComputedStyle(el)
        return { bg: cs.backgroundColor, scale: cs.scale }
      })
    expect(await look()).toEqual({ bg: 'rgb(255, 255, 255)', scale: 'none' })
    const box = (await sw.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await expect.poll(async () => (await look()).scale).not.toBe('none')
    expect((await look()).bg).not.toBe('rgb(255, 255, 255)')
    await page.mouse.up()
    await expect(sw).toHaveAttribute('aria-checked', 'false')
    await expect.poll(async () => (await look()).scale).toBe('none')
    expect(errors).toEqual([])
  })
})
