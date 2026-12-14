import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
import { expect, type Page } from '@playwright/test'
import { openStory, storyUrl, test, type Theme } from './helpers'

/**
 * Accessibility, on Chromium (axe-core runs in the page; the other engines add nothing for it):
 *
 *   - axe over every story, in both appearances, with every WCAG 2.2 A/AA and best-practice rule
 *     except the ones that are about a whole page (a component in isolation has no landmarks);
 *   - the same over the main stories in Increased Contrast, Reduce Transparency and Reduce Motion;
 *   - keyboard operation of the components that are not Radix's;
 *   - the preferences themselves: media queries and their `data-*` equivalents change what is drawn.
 */
// eslint-disable-next-line no-empty-pattern
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'axe runs on Chromium only')
})

const PAGE_RULES = ['region', 'landmark-one-main', 'page-has-heading-one', 'heading-order']
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

// Stories where the page, not the component, is wrong by design (none today).
const SKIP = new Set<string>([])

const MAIN = [
  'controls-button--variants',
  'controls-switch--on',
  'controls-toggle--states',
  'content-list--settings',
  'navigation-tabbar--floating',
  'navigation-navigationbar--large-title',
  'overlays-popover--open',
  'overlays-dropdownmenu--open',
  'overlays-sheet--open',
  'overlays-dialog--alert-open',
  'forms-field--states',
  'forms-field--controls',
  'overview-accent-colors--board',
  'forms-datepicker--open',
  'content-table--grouped',
  'navigation-pagination--states',
  'content-empty--in-card',
  'status-skeleton--list-loading',
]

async function violations(page: Page) {
  for (let attempt = 0; ; attempt++) {
    try {
      const results = await new AxeBuilder({ page })
        .withTags(TAGS)
        .disableRules(PAGE_RULES)
        .exclude('.sb-show-errordisplay')
        .analyze()
      return results.violations.map(
        (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
      )
    } catch (error) {
      // Storybook's own accessibility panel may be running axe on this page: wait and retry.
      if (attempt > 4 || !/already running/.test(String(error))) throw error
      await page.waitForTimeout(400)
    }
  }
}

/** Every story in the static build the tests run against. */
function storyIds() {
  const index = JSON.parse(readFileSync('storybook-static/index.json', 'utf8')) as {
    entries: Record<string, { id: string; type: string }>
  }
  return Object.values(index.entries)
    .filter((e) => e.type === 'story' && !SKIP.has(e.id))
    .map((e) => e.id)
}

test.describe('axe', () => {
  test.describe.configure({ mode: 'parallel', timeout: 60_000 })
  // Springs and fades are not what axe is checking, and a half-faded colour is not a contrast.
  test.use({ reducedMotion: 'reduce' })

  for (const id of storyIds()) {
    test(`${id}`, async ({ page }) => {
      const failures: string[] = []
      for (const theme of ['light', 'dark'] as Theme[]) {
        await openStory(page, id, theme)
        await page.waitForTimeout(250)
        for (const v of await violations(page)) failures.push(`[${theme}] ${v}`)
      }
      expect(failures).toEqual([])
    })
  }

  for (const [name, globals] of [
    ['increased contrast', 'contrast:more'],
    ['reduced transparency (glass off)', 'glass:off'],
    ['reduced motion', 'motion:reduce'],
    ['lite glass', 'glass:lite'],
  ] as const) {
    test(`main stories in ${name}`, async ({ page }) => {
      const failures: string[] = []
      for (const id of MAIN) {
        for (const theme of ['light', 'dark'] as Theme[]) {
          await page.goto(`${storyUrl(id, theme)};${globals}`)
          await page.waitForFunction(
            () => document.querySelector('#storybook-root')?.childElementCount,
          )
          await page.waitForTimeout(250)
          for (const v of await violations(page)) failures.push(`${id} [${theme}] ${v}`)
        }
      }
      expect(failures).toEqual([])
    })
  }
})

test.describe('keyboard', () => {
  test('TabBar: arrows move the selection, Home and End jump, one tab stop', async ({ page }) => {
    await openStory(page, 'navigation-tabbar--floating')
    const tabs = page.getByRole('tab')
    await tabs.first().focus()
    await page.keyboard.press('ArrowRight')
    await expect(tabs.nth(1)).toBeFocused()
    await page.keyboard.press('End')
    await expect(tabs.last()).toBeFocused()
    await page.keyboard.press('Home')
    await expect(tabs.first()).toBeFocused()
    // The list is a single tab stop (roving tabindex).
    expect(await tabs.evaluateAll((els) => els.filter((e) => e.tabIndex === 0).length)).toBe(1)
  })

  test('PageControl: arrow keys turn the page', async ({ page }) => {
    await openStory(page, 'navigation-pagecontrol--interactive')
    const dots = page.getByRole('button', { name: /^第 \d 页/ })
    const current = dots.filter({ has: page.locator('[aria-current="page"]') })
    void current
    await page.locator('[aria-current="page"]').focus()
    await page.keyboard.press('ArrowRight')
    await expect(dots.nth(2)).toHaveAttribute('aria-current', 'page')
  })

  test('Stepper: its buttons work with Space and Enter and announce the value', async ({
    page,
  }) => {
    await openStory(page, 'controls-stepper--default')
    const live = page.locator('.lg-stepper [aria-live]')
    const before = Number(await live.textContent())
    await page.getByRole('button', { name: 'Increase' }).focus()
    await page.keyboard.press('Space')
    await expect(live).toHaveText(String(before + 1))
    await page.getByRole('button', { name: 'Decrease' }).focus()
    await page.keyboard.press('Enter')
    await expect(live).toHaveText(String(before))
  })

  test('NumberField: Arrow up and down change the value', async ({ page }) => {
    await openStory(page, 'controls-numberfield--default')
    const input = page.getByRole('spinbutton').first()
    await input.focus()
    const before = Number(await input.getAttribute('aria-valuenow'))
    await page.keyboard.press('ArrowUp')
    await expect(input).toHaveAttribute('aria-valuenow', String(before + 1))
    await page.keyboard.press('ArrowDown')
    await expect(input).toHaveAttribute('aria-valuenow', String(before))
  })

  test('OTPField: one labelled input that takes the whole code', async ({ page }) => {
    await openStory(page, 'forms-otpfield--empty')
    const input = page.getByRole('textbox')
    await expect(input).toHaveCount(1)
    await input.focus()
    await page.keyboard.type('123456')
    await expect(input).toHaveValue('123456')
    await page.keyboard.press('Backspace')
    await expect(input).toHaveValue('12345')
  })

  test('Switch, Checkbox and Toggle: Space toggles them', async ({ page }) => {
    await openStory(page, 'controls-switch--off')
    const sw = page.getByRole('switch').first()
    await sw.focus()
    await page.keyboard.press('Space')
    await expect(sw).toHaveAttribute('aria-checked', 'true')
    await openStory(page, 'controls-checkbox--unchecked')
    const box = page.getByRole('checkbox').first()
    await box.focus()
    await page.keyboard.press('Space')
    await expect(box).toHaveAttribute('aria-checked', 'true')
    await openStory(page, 'controls-toggle--states')
    const toggle = page.getByRole('button', { name: 'Off', exact: true })
    await toggle.focus()
    await page.keyboard.press('Enter')
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  })

  test('Tabs: arrows move between triggers', async ({ page }) => {
    await openStory(page, 'controls-tabs--segmented')
    const tabs = page.getByRole('tab')
    await tabs.first().focus()
    await page.keyboard.press('ArrowRight')
    await expect(tabs.nth(1)).toBeFocused()
  })

  test('a Popover is a named dialog, Escape closes it and returns focus', async ({ page }) => {
    await openStory(page, 'overlays-popover--closed')
    const trigger = page.getByRole('button').first()
    await trigger.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAccessibleName(/.+/)
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('DatePicker: opens on the chosen day, arrows move, Enter picks and closes', async ({
    page,
  }) => {
    await openStory(page, 'forms-datepicker--fields')
    const trigger = page.getByRole('button', { name: /Check-in/ })
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog', { name: 'Choose date' })).toBeVisible()
    await expect(page.locator(':focus')).toHaveAccessibleName(/December 18, 2026/)
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowDown')
    await expect(page.locator(':focus')).toHaveAccessibleName(/December 26, 2026/)
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog')).toBeHidden()
    await expect(trigger).toHaveAccessibleName(/Dec 26, 2026/)
    await expect(trigger).toBeFocused()
  })

  test('Table: sort headers are buttons and aria-sort follows them', async ({ page }) => {
    await openStory(page, 'content-table--grouped')
    const name = page.getByRole('columnheader', { name: /Name/ })
    await expect(name).toHaveAttribute('aria-sort', 'none')
    await name.getByRole('button').focus()
    await page.keyboard.press('Enter')
    await expect(name).toHaveAttribute('aria-sort', 'ascending')
    await expect(page.getByRole('columnheader', { name: /Miles/ })).toHaveAttribute(
      'aria-sort',
      'none',
    )
  })

  test('a scrolling Table can be reached with the keyboard', async ({ page }) => {
    await openStory(page, 'content-table--sticky-header')
    const region = page.getByRole('region', { name: 'Trails' })
    await region.focus()
    await page.keyboard.press('PageDown')
    await expect.poll(() => region.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
    // The header stays put.
    const top = await page.getByRole('columnheader', { name: /Name/ }).evaluate((el) => {
      return (
        el.getBoundingClientRect().top - el.closest('.lg-table-wrap')!.getBoundingClientRect().top
      )
    })
    expect(Math.abs(top)).toBeLessThan(2)
  })

  test('a scrolling ScrollArea can be reached with the keyboard', async ({ page }) => {
    await openStory(page, 'content-scrollarea--vertical')
    await page.keyboard.press('Tab')
    const focused = await page.evaluate(() => document.activeElement?.className ?? '')
    expect(focused).toContain('lg-scroll-viewport')
  })
})

test.describe('preferences', () => {
  test('reduced motion stills the skeleton shimmer', async ({ page }) => {
    await openStory(page, 'status-skeleton--list-loading')
    const sk = page.locator('.lg-skeleton').first()
    expect(await sk.evaluate((el) => getComputedStyle(el).animationName)).toBe(
      'lg-skeleton-shimmer',
    )
    await page.emulateMedia({ reducedMotion: 'reduce' })
    expect(await sk.evaluate((el) => getComputedStyle(el).animationName)).toBe('none')
    expect(await sk.evaluate((el) => getComputedStyle(el).backgroundImage)).toBe('none')
  })

  test('reduced motion stops transitions and animations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openStory(page, 'controls-button--glass')
    const duration = await page
      .locator('.lg-button')
      .first()
      .evaluate((el) => getComputedStyle(el).transitionDuration)
    expect(parseFloat(duration)).toBeLessThan(0.001)
  })

  test('data-motion="reduce" does the same without the media query', async ({ page }) => {
    await page.goto(`${storyUrl('controls-button--glass')};motion:reduce`)
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'reduce')
    const duration = await page
      .locator('.lg-button')
      .first()
      .evaluate((el) => getComputedStyle(el).transitionDuration)
    expect(parseFloat(duration)).toBeLessThan(0.001)
  })

  test('increased contrast puts a hairline edge on glass and darkens secondary text', async ({
    page,
  }) => {
    await openStory(page, 'content-list--settings')
    const normal = await page.evaluate(
      () => getComputedStyle(document.querySelector('.lg-list-subtitle, .lg-list-header')!).color,
    )
    await page.emulateMedia({ contrast: 'more' })
    const more = await page.evaluate(
      () => getComputedStyle(document.querySelector('.lg-list-subtitle, .lg-list-header')!).color,
    )
    expect(more).not.toBe(normal)
    // The list's switches have a white knob: it gets the hairline too.
    expect(
      await page.evaluate(
        () => getComputedStyle(document.querySelector('.lg-switch-thumb')!).boxShadow,
      ),
    ).toContain('inset')
    await openStory(page, 'controls-button--variants')
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            getComputedStyle(
              document.querySelector('.liqui-glass .liqui-glass__tint') ?? document.body,
            ).boxShadow,
        ),
      )
      .toContain('inset')
  })

  test('data-contrast="more" matches the media query', async ({ page }) => {
    await page.goto(`${storyUrl('controls-button--variants')};contrast:more`)
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            getComputedStyle(
              document.querySelector('.liqui-glass .liqui-glass__tint') ?? document.body,
            ).boxShadow,
        ),
      )
      .toContain('inset')
  })

  test('reduced transparency draws solid glass when no ThemeProvider says otherwise', async ({
    page,
  }) => {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
    })
    // `glass:system` leaves the ThemeProvider's `glass` unset, so the system setting decides.
    await page.goto(`${storyUrl('controls-button--glass')};glass:system`)
    await page.waitForFunction(() => document.querySelector('#storybook-root')?.childElementCount)
    const supported = await page.evaluate(
      () => matchMedia('(prefers-reduced-transparency: reduce)').matches,
    )
    test.skip(!supported, 'this Chromium has no prefers-reduced-transparency')
    await expect(page.locator('.liqui-glass--solid').first()).toBeVisible()
    await cdp.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-transparency', value: 'no-preference' }],
    })
    await expect(page.locator('.liqui-glass--solid')).toHaveCount(0)
  })

  test('glass="off" backs the surface with a solid material and no backdrop blur', async ({
    page,
  }) => {
    await page.goto(`${storyUrl('controls-button--glass')};glass:off`)
    await expect(page.locator('.liqui-glass--solid').first()).toBeVisible()
    const filters = await page
      .locator(
        '.liqui-glass--solid .liqui-glass__backdrop, .liqui-glass--solid .liqui-glass__refract',
      )
      .count()
    expect(filters).toBe(0)
  })

  test('forced colors: glass layers are dropped and focus is a system-colour outline', async ({
    browser,
  }) => {
    const context = await browser.newContext({ forcedColors: 'active' })
    const page = await context.newPage()
    await openStory(page, 'controls-button--glass')
    expect(
      await page
        .locator('.liqui-glass__tint')
        .first()
        .evaluate((el) => getComputedStyle(el).display),
    ).toBe('none')
    await page.keyboard.press('Tab')
    const outline = await page.evaluate(() => {
      const s = getComputedStyle(document.activeElement!)
      return `${s.outlineStyle} ${s.outlineWidth}`
    })
    expect(outline).toBe('solid 3px')
    await context.close()
  })
})
