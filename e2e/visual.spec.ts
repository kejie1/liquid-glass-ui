import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test, type Page } from '@playwright/test'
import { storyUrl } from './helpers'

/**
 * Visual regression (Chromium, Linux): `npm run test:visual`.
 *
 * Every case is one story under one set of Storybook globals (appearance, glass mode, accent,
 * contrast). The page is made deterministic first:
 *   - the UI font is replaced by a bundled one (e2e/fonts), so installed system fonts don't matter;
 *   - animations are disabled, Reduce Motion is on, the caret is hidden;
 *   - we wait for fonts, the wallpaper and the glass engine (displacement maps) to be ready.
 */
test.skip(
  process.platform !== 'linux' && !process.env.LG_VR_ANY_OS,
  'Baselines are Linux baselines (same OS as CI). Run on Linux/WSL/Docker, or set LG_VR_ANY_OS=1 to try anyway.',
)

type Globals = Record<string, string>
interface Case {
  /** Story id. */
  id: string
  /** Extra Storybook globals; `theme` defaults to light. */
  globals?: Globals
  /** Snapshot name suffix, e.g. `dark`, `lite`, `accent-orange`. */
  tag: string
}

/** The stories worth pinning, light and dark. */
const MAIN = [
  // controls
  'controls-button--variants',
  'controls-button--sizes',
  'controls-badge--all',
  'controls-switch--on',
  'controls-toggle--states',
  'controls-checkbox--checked',
  'controls-radiogroup--default',
  'controls-slider--states',
  'controls-stepper--default',
  'controls-tabs--segmented',
  'controls-input--types',
  'controls-searchfield--filled',
  'controls-select--open',
  'forms-multiselect--open',
  'forms-field--states',
  // overlays
  'overlays-popover--open',
  'overlays-popover-tail--sides',
  'overlays-dropdownmenu--open',
  'overlays-dialog--alert-open',
  'overlays-sheet--open',
  'overlays-actionsheet--open',
  'overlays-toast--stack',
  'overlays-tooltip--open',
  // navigation and content
  'navigation-navigationbar--large-title',
  'navigation-tabbar--floating',
  'navigation-toolbar--floating',
  'navigation-menubar--open',
  'content-list--settings',
  'content-accordion--default',
  'status-progress--default',
  'layout-card--widget',
  'material-glasssurface--materials',
  'overview-accent-colors--board',
  // step 6 components
  'forms-datepicker--open',
  'forms-datepicker--range-open',
  'forms-datepicker--compact',
  'forms-datepicker--inline-cjk',
  'content-table--grouped',
  'content-table--plain',
  'content-table--empty-state',
  'navigation-pagination--states',
  'navigation-breadcrumb--variants',
  'overlays-drawer--left',
  'overlays-drawer--right',
  'content-empty--in-card',
  'content-empty--search',
  'status-skeleton--list-loading',
  // experience polish
  'forms-datepicker--with-time-open',
  'forms-datepicker--month-year-picker',
  'forms-timepicker--inline',
  'content-table--select-all',
]

/** A handful that show every glass mode: the material is what differs between them. */
const MODE_STORIES = [
  'controls-button--variants',
  'controls-switch--on',
  'overlays-popover--open',
  'overlays-dialog--alert-open',
  'navigation-tabbar--floating',
  'content-list--settings',
  'forms-datepicker--open',
  'content-table--grouped',
]

/** Accent: one preset, and the custom brand colour. */
const ACCENT_STORIES = [
  'controls-button--variants',
  'controls-slider--states',
  'controls-tabs--segmented',
]

const cases: Case[] = [
  ...MAIN.flatMap((id): Case[] => [
    { id, tag: 'light' },
    { id, tag: 'dark', globals: { theme: 'dark' } },
  ]),
  ...MODE_STORIES.flatMap((id): Case[] => [
    { id, tag: 'lite', globals: { glass: 'lite' } },
    { id, tag: 'off', globals: { glass: 'off' } },
  ]),
  {
    id: 'navigation-tabbar--floating',
    tag: 'lite-dark',
    globals: { glass: 'lite', theme: 'dark' },
  },
  { id: 'overlays-popover--open', tag: 'off-dark', globals: { glass: 'off', theme: 'dark' } },
  ...ACCENT_STORIES.flatMap((id): Case[] => [
    { id, tag: 'accent-orange', globals: { accent: 'orange' } },
    { id, tag: 'accent-purple-dark', globals: { accent: 'purple', theme: 'dark' } },
    { id, tag: 'accent-brand', globals: { accent: 'brand' } },
  ]),
  // The photo wallpaper (soft, natural content behind the glass), on a few.
  { id: 'overlays-popover--open', tag: 'photo', globals: { wallpaper: 'valley' } },
  {
    id: 'navigation-tabbar--floating',
    tag: 'photo-dark',
    globals: { wallpaper: 'valley', theme: 'dark' },
  },
  { id: 'overlays-dialog--alert-open', tag: 'photo', globals: { wallpaper: 'valley' } },
  { id: 'controls-button--variants', tag: 'contrast-more', globals: { contrast: 'more' } },
  {
    id: 'controls-button--variants',
    tag: 'contrast-more-dark',
    globals: { contrast: 'more', theme: 'dark' },
  },
]

const FONT = fileURLToPath(new URL('./fonts/Inter-latin-var.ttf', import.meta.url))
const FONT_URL = '**/__vr/Inter-latin-var.ttf'
const FONT_CSS = `
@font-face { font-family: 'LG Test Sans'; src: url('/__vr/Inter-latin-var.ttf') format('truetype'); font-weight: 100 900; }
:root, [data-theme] { --lg-font: 'LG Test Sans', sans-serif !important; }
html, body, button, input, textarea, select { font-family: 'LG Test Sans', sans-serif !important; }
/* Sub-pixel text positioning varies with the GPU/driver; grayscale AA is the stable choice. */
* { -webkit-font-smoothing: antialiased; text-rendering: geometricPrecision; }
`

const url = (c: Case) => {
  // Stripes by default: flat colours with hard edges show refraction, tint and rim changes best,
  // and keep the PNG baselines small (a photo wallpaper makes each one ~700 kB).
  const globals = { theme: 'light', wallpaper: 'stripes', ...c.globals }
  const g = Object.entries(globals)
    .map(([k, v]) => `${k}:${v}`)
    .join(';')
  return storyUrl(c.id).replace(/&globals=.*$/, `&globals=${g}`)
}

async function settle(page: Page, theme: string) {
  if (theme === 'dark') await expect(page.locator('html')).toHaveClass(/\bdark\b/)
  await page.evaluate(async () => {
    await document.fonts.ready
    // Wallpapers are CSS backgrounds: decode them before the first frame is judged.
    const urls = new Set<string>()
    for (const el of document.querySelectorAll<HTMLElement>('*')) {
      for (const m of getComputedStyle(el).backgroundImage.matchAll(/url\(["']?([^"')]+)["']?\)/g))
        urls.add(m[1])
    }
    await Promise.all(
      [...urls].map(
        (u) =>
          new Promise((resolve) => {
            const img = new Image()
            img.onload = img.onerror = () => resolve(null)
            img.src = u
          }),
      ),
    )
  })
  // The glass engine renders displacement maps off the critical path; wait until it has been
  // quiet for a while (only measurable with __LQ_PERF__, set below).
  await page.waitForFunction(
    () =>
      new Promise<boolean>((resolve) => {
        const read = () => window.__lqGlassStats?.().lastImageAt ?? 0
        const first = read()
        setTimeout(() => resolve(read() === first), 350)
      }),
    undefined,
    { timeout: 15_000, polling: 100 },
  )
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  )
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.__LQ_PERF__ = true
  })
  await page.route(FONT_URL, (route) =>
    route.fulfill({
      path: FONT,
      contentType: 'font/ttf',
      headers: { 'Cache-Control': 'no-store' },
    }),
  )
})

test.describe('visual', () => {
  // The story list is data: fail loudly if a pinned story is renamed or removed.
  test('pinned stories exist', () => {
    const index = JSON.parse(readFileSync('storybook-static/index.json', 'utf8')) as {
      entries: Record<string, unknown>
    }
    const missing = [...new Set(cases.map((c) => c.id))].filter((id) => !(id in index.entries))
    expect(missing).toEqual([])
  })

  for (const c of cases) {
    test(`${c.id} [${c.tag}]`, async ({ page }) => {
      await page.goto(url(c))
      await page.waitForFunction(() => {
        const root = document.querySelector('#storybook-root')
        return !!root && root.childElementCount > 0
      })
      await page.addStyleTag({ content: FONT_CSS })
      await settle(page, c.globals?.theme ?? 'light')
      await expect(page).toHaveScreenshot(`${c.id}--${c.tag}.png`)
    })
  }
})
