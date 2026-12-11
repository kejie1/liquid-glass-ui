/* global document, addEventListener */
// Records the short loop in the README: the glass following the pointer, then a bottom sheet
// dragged away and brought back. It is the "Overlays/Sheet › Open" story, filmed with
// Playwright's video recorder and encoded to an animated WebP with ffmpeg.
//
//   npm run build-storybook
//   node scripts/serve-static.mjs storybook-static 6007 &
//   node scripts/hero-motion.mjs     # -> docs/assets/glass-motion.webp (aim: well under 3 MB)
import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const base = process.env.STORYBOOK_URL ?? 'http://localhost:6007'
const outDir = fileURLToPath(new URL('../docs/assets/', import.meta.url))
const font = fileURLToPath(new URL('../e2e/fonts/Inter-latin-var.ttf', import.meta.url))
const W = 560
const H = 520
const tmp = mkdtempSync(join(tmpdir(), 'lg-motion-'))

const css = `
@font-face { font-family: 'LG Test Sans'; src: url('/__vr/Inter-latin-var.ttf') format('truetype'); font-weight: 100 900; }
:root, [data-theme] { --lg-font: 'LG Test Sans', sans-serif !important; }
html, body, button, input, textarea, select { font-family: 'LG Test Sans', sans-serif !important; }
#__cursor { position: fixed; z-index: 99999; left: 0; top: 0; width: 26px; height: 26px; margin: -13px 0 0 -13px;
  border-radius: 50%; background: rgba(255,255,255,.55); border: 1.5px solid rgba(255,255,255,.9);
  box-shadow: 0 2px 10px rgba(0,0,0,.25); pointer-events: none; transition: transform .12s ease-out; }
#__cursor[data-down] { transform: scale(.78); background: rgba(255,255,255,.8); }
`

const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: W, height: H },
  recordVideo: { dir: tmp, size: { width: W, height: H } },
})
const page = await context.newPage()
await page.route('**/__vr/Inter-latin-var.ttf', (route) =>
  route.fulfill({ path: font, contentType: 'font/ttf' }),
)
await page.addInitScript(() => {
  addEventListener('DOMContentLoaded', () => {
    const dot = document.createElement('div')
    dot.id = '__cursor'
    document.body.append(dot)
    addEventListener(
      'pointermove',
      (e) => (dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`),
      true,
    )
    addEventListener('pointerdown', () => dot.setAttribute('data-down', ''), true)
    addEventListener('pointerup', () => dot.removeAttribute('data-down'), true)
  })
})
await page.goto(
  `${base}/iframe.html?id=overlays-sheet--open&viewMode=story&globals=theme:light;wallpaper:mesh`,
)
await page.addStyleTag({ content: css })
await page.evaluate(() => document.fonts.ready)
await page.waitForSelector('[role="dialog"]')
await page.waitForTimeout(900)
const start = Date.now()

const sheet = await page.locator('[role="dialog"]').boundingBox()
const cx = sheet.x + sheet.width / 2
const move = (x, y, steps = 24) => page.mouse.move(x, y, { steps })

// 1. The highlight follows the pointer across the sheet.
await move(sheet.x + 40, sheet.y + 90, 2)
await page.waitForTimeout(200)
await move(sheet.x + sheet.width - 40, sheet.y + 140, 60)
await move(cx, sheet.y + sheet.height - 60, 40)
await page.waitForTimeout(250)

// 2. Drag the grabber down and let go: the sheet flies off.
const grabY = sheet.y + 10
await move(cx, grabY, 30)
await page.mouse.down()
for (let i = 1; i <= 16; i++) {
  await page.mouse.move(cx, grabY + i * 17)
  await page.waitForTimeout(32)
}
await page.mouse.up()
await page.waitForTimeout(900)

// 3. Bring it back.
const trigger = page.getByRole('button', { name: 'Filters' })
const box = await trigger.boundingBox()
await move(box.x + box.width / 2, box.y + box.height / 2, 30)
await page.waitForTimeout(200)
await trigger.click()
await page.waitForTimeout(1300)
const seconds = (Date.now() - start) / 1000

await context.close()
await browser.close()

const video = readdirSync(tmp).find((f) => f.endsWith('.webm'))
mkdirSync(outDir, { recursive: true })
const out = join(outDir, 'glass-motion.webp')
// Skip the page load at the start of the recording, then trim to what was filmed.
execFileSync(
  'ffmpeg',
  [
    '-y',
    '-loglevel',
    'error',
    '-sseof',
    `-${seconds.toFixed(2)}`,
    '-i',
    join(tmp, video),
    '-vf',
    'fps=15,scale=560:-1:flags=lanczos',
    '-c:v',
    'libwebp_anim',
    '-loop',
    '0',
    '-quality',
    '62',
    '-compression_level',
    '6',
    out,
  ],
  { stdio: 'inherit' },
)
rmSync(tmp, { recursive: true, force: true })
console.log('wrote', out)
