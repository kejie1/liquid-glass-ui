/* global document, window */
// Renders the README / docs hero image from the built Storybook (the "Overview/Hero" story).
//
//   npm run build-storybook
//   node scripts/serve-static.mjs storybook-static 6007 &
//   node scripts/hero.mjs            # -> docs/assets/hero.webp (+ hero.png when WEBP=0)
//
// The story is photographed in light and dark with the same bundled font the visual tests use,
// then the two halves are joined along a slanted edge. Needs Playwright's Chromium and ffmpeg
// (with libwebp) on the PATH for the WebP encode.
import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const base = process.env.STORYBOOK_URL ?? 'http://localhost:6007'
const wallpaper = process.env.WALLPAPER ?? 'mesh'
const outDir = fileURLToPath(new URL('../docs/assets/', import.meta.url))
const font = fileURLToPath(new URL('../e2e/fonts/Inter-latin-var.ttf', import.meta.url))
const W = 1280
const H = 720

const css = `
@font-face { font-family: 'LG Test Sans'; src: url('/__vr/Inter-latin-var.ttf') format('truetype'); font-weight: 100 900; }
:root, [data-theme] { --lg-font: 'LG Test Sans', sans-serif !important; }
html, body, button, input, textarea, select { font-family: 'LG Test Sans', sans-serif !important; }
* { -webkit-font-smoothing: antialiased; text-rendering: geometricPrecision; }
`

mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch()

async function shoot(theme) {
  const context = await browser.newContext({
    viewport: { width: W, height: H },
    deviceScaleFactor: 2,
  })
  const page = await context.newPage()
  await page.addInitScript(() => {
    window.__LQ_PERF__ = true
  })
  await page.route('**/__vr/Inter-latin-var.ttf', (route) =>
    route.fulfill({ path: font, contentType: 'font/ttf' }),
  )
  await page.goto(
    `${base}/iframe.html?id=overview-hero--showcase&viewMode=story&globals=theme:${theme};wallpaper:${wallpaper}`,
  )
  await page.waitForSelector('#storybook-root *')
  await page.addStyleTag({ content: css })
  await page.evaluate(() => document.fonts.ready)
  // Let the glass engine finish its displacement maps.
  await page.waitForFunction(
    () =>
      new Promise((resolve) => {
        const read = () => window.__lqGlassStats?.().lastImageAt ?? 0
        const first = read()
        setTimeout(() => resolve(read() === first), 400)
      }),
    undefined,
    { timeout: 15_000, polling: 100 },
  )
  await page.waitForTimeout(500)
  const png = await page.screenshot()
  await context.close()
  return png.toString('base64')
}

const light = await shoot('light')
const dark = await shoot('dark')

// Join the two halves: light on the left, dark on the right, split on a slight slant.
const page = await (
  await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })
).newPage()
const slant = 70 // px the edge leans across the full height
await page.setContent(`<!doctype html><style>
  html,body{margin:0;background:#000} .f{position:relative;width:${W}px;height:${H}px;overflow:hidden}
  img{position:absolute;inset:0;width:${W}px;height:${H}px}
  .d{clip-path:polygon(${W / 2 + slant / 2}px 0,${W}px 0,${W}px ${H}px,${W / 2 - slant / 2}px ${H}px)}
</style><div class="f"><img src="data:image/png;base64,${light}"><img class="d" src="data:image/png;base64,${dark}"><svg width="${W}" height="${H}" style="position:absolute;inset:0"><line x1="${W / 2 + slant / 2}" y1="0" x2="${W / 2 - slant / 2}" y2="${H}" stroke="rgba(255,255,255,.65)" stroke-width="1.5"/></svg></div>`)
await page.evaluate(() =>
  Promise.all([...document.images].map((i) => (i.decode ? i.decode() : null))),
)
const joined = await page.screenshot({ type: 'png' })
const png = fileURLToPath(new URL('hero.png', `file://${outDir}`))
writeFileSync(png, joined)
await browser.close()

if (process.env.WEBP !== '0') {
  const webp = png.replace(/\.png$/, '.webp')
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-loglevel',
      'error',
      '-i',
      png,
      '-c:v',
      'libwebp',
      '-quality',
      '86',
      '-compression_level',
      '6',
      webp,
    ],
    { stdio: 'inherit' },
  )
  execFileSync('rm', ['-f', png])
  console.log('wrote', webp)
} else {
  console.log('wrote', png)
}
