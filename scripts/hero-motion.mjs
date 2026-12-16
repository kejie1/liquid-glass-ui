/* global document, addEventListener */
// Records the short loop in the README: a pointer sweeps across a glass card (the highlight
// follows it), flips a Switch, drags a Slider and changes a segmented control, then puts all
// three back. It is the "Overview/Motion" story, filmed at 2x with the DevTools screencast (the
// frames carry timestamps, so they are resampled to a steady frame rate) and encoded to an
// animated WebP with ffmpeg.
//
//   npm run build-storybook
//   node scripts/serve-static.mjs storybook-static 6007 &
//   node scripts/hero-motion.mjs     # -> docs/assets/glass-motion.webp (aim: under 2 MB)
//
// Needs Playwright's Chromium (the blur and refraction do not render in headless Firefox) and
// ffmpeg with libwebp on the PATH. FPS=24 QUALITY=92 tune the encode.
import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const base = process.env.STORYBOOK_URL ?? 'http://localhost:6007'
const fps = Number(process.env.FPS ?? 24)
const quality = process.env.QUALITY ?? '92'
const outDir = fileURLToPath(new URL('../docs/assets/', import.meta.url))
const font = fileURLToPath(new URL('../e2e/fonts/Inter-latin-var.ttf', import.meta.url))
const W = 720
const H = 560
const tmp = mkdtempSync(join(tmpdir(), 'lg-motion-'))

const css = `
@font-face { font-family: 'LG Test Sans'; src: url('/__vr/Inter-latin-var.ttf') format('truetype'); font-weight: 100 900; }
:root, [data-theme] { --lg-font: 'LG Test Sans', sans-serif !important; }
html, body, button, input, textarea, select { font-family: 'LG Test Sans', sans-serif !important; }
* { -webkit-font-smoothing: antialiased; cursor: none !important; }
/* An arrow pointer: black with a white outline and a soft shadow, tip at the element's origin. */
#__cursor { position: fixed; z-index: 99999; left: 0; top: 0; width: 28px; height: 28px; pointer-events: none;
  opacity: 0; transition: opacity .25s ease; will-change: transform;
  filter: drop-shadow(0 2px 3px rgba(0,0,0,.35)); transform: translate(-40px, 600px); }
#__cursor svg { display: block; transform-origin: 3px 2px; transition: transform .1s ease-out; }
#__cursor[data-down] svg { transform: scale(.86); }
`
const arrow = `<svg viewBox="0 0 28 28" width="28" height="28"><path d="M4 2.5v19.2l5.1-4.6 3.4 7.6 3.3-1.5-3.4-7.5 7-.3z" fill="#111" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>`

// The screencast only comes out at 2x when the browser itself runs at a 2x scale factor.
const browser = await chromium.launch({ args: ['--force-device-scale-factor=2'] })
const context = await browser.newContext({
  viewport: { width: W, height: H },
})
const page = await context.newPage()
await page.route('**/__vr/Inter-latin-var.ttf', (route) =>
  route.fulfill({ path: font, contentType: 'font/ttf' }),
)
await page.addInitScript((svg) => {
  addEventListener('DOMContentLoaded', () => {
    const el = document.createElement('div')
    el.id = '__cursor'
    el.innerHTML = svg
    document.body.append(el)
    addEventListener(
      'pointermove',
      (e) => {
        el.style.opacity = '1'
        el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
      },
      true,
    )
    addEventListener('pointerdown', () => el.setAttribute('data-down', ''), true)
    addEventListener('pointerup', () => el.removeAttribute('data-down'), true)
  })
}, arrow)
await page.goto(
  `${base}/iframe.html?id=overview-motion--showcase&viewMode=story&globals=theme:light;wallpaper:valley`,
)
await page.addStyleTag({ content: css })
await page.evaluate(() => document.fonts.ready)
await page.waitForSelector('[role="switch"]')
await page.waitForTimeout(1200)

// DevTools screencast: a frame whenever the screen changes, with its timestamp (seconds).
const cdp = await context.newCDPSession(page)
const frames = []
cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
  frames.push({ data, ts: metadata.timestamp })
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
})
await cdp.send('Page.startScreencast', {
  format: 'jpeg',
  quality: 96,
  maxWidth: W * 2,
  maxHeight: H * 2,
  everyNthFrame: 1,
})

// A pointer that eases between points, in real time.
let at = { x: -30, y: 520 }
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
async function glide(to, ms, bend = 0) {
  const from = at
  const begin = Date.now()
  for (;;) {
    const raw = Math.min(1, (Date.now() - begin) / ms)
    const t = ease(raw)
    const arc = Math.sin(Math.PI * t) * bend
    await page.mouse.move(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t + arc)
    if (raw >= 1) break
  }
  at = to
}
const center = (b) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 })
async function click(to) {
  await glide(to, 480)
  await page.waitForTimeout(120)
  await page.mouse.down()
  await page.waitForTimeout(110)
  await page.mouse.up()
}
async function drag(thumbAt, toX, ms) {
  await glide(thumbAt, 450)
  await page.waitForTimeout(150)
  await page.mouse.down()
  await page.waitForTimeout(90)
  await glide({ x: toX, y: thumbAt.y }, ms)
  await page.mouse.up()
}

const card = await page.locator('.lg-card').first().boundingBox()
const sw = center(await page.getByRole('switch', { name: 'Offline maps' }).boundingBox())
const track = await page.locator('.lg-slider-track').first().boundingBox()
const tab = async (name) => center(await page.getByRole('tab', { name }).boundingBox())
const thumb = () => page.locator('[role="slider"]').first().boundingBox().then(center)

const t0 = Date.now() / 1000
await page.waitForTimeout(500)
// 1. The highlight follows the pointer across the glass.
await glide({ x: card.x + 26, y: card.y + card.height - 40 }, 500)
await glide({ x: card.x + card.width - 40, y: card.y + 50 }, 1100, -50)
// 2. Switch on, slider out, segmented control along.
await click(sw)
await page.waitForTimeout(300)
const lo = await thumb()
await drag(lo, track.x + track.width * 0.78, 800)
await page.waitForTimeout(350)
await click(await tab('Week'))
await page.waitForTimeout(300)
await click(await tab('Month'))
await page.waitForTimeout(400)
// 3. And back, so the loop closes on the state it began in.
await click(await tab('Day'))
await page.waitForTimeout(350)
await drag(await thumb(), track.x + track.width * 0.3, 650)
await page.waitForTimeout(250)
await click(sw)
await page.waitForTimeout(300)
await glide({ x: W + 40, y: card.y + card.height + 40 }, 700)
await page.waitForTimeout(600)
const t1 = Date.now() / 1000

await cdp.send('Page.stopScreencast')
await browser.close()

// Resample to a steady rate: each output frame is the latest screencast frame at or before it.
const origin = frames.find((f) => f.ts >= t0 - 0.05)?.ts ?? frames[0].ts
const start = Math.max(origin, frames[0].ts)
const seconds = t1 - t0
const total = Math.round(seconds * fps)
const list = []
let k = 0
for (let i = 0; i < total; i++) {
  const t = start + i / fps
  while (k + 1 < frames.length && frames[k + 1].ts <= t) k++
  list.push(k)
}
const used = new Set(list)
for (const i of used) writeFileSync(join(tmp, `f${i}.jpg`), Buffer.from(frames[i].data, 'base64'))
writeFileSync(
  join(tmp, 'list.txt'),
  list.map((i) => `file 'f${i}.jpg'\nduration ${1 / fps}`).join('\n') +
    `\nfile 'f${list.at(-1)}.jpg'\n`,
)
mkdirSync(outDir, { recursive: true })
const out = join(outDir, 'glass-motion.webp')
execFileSync(
  'ffmpeg',
  [
    '-y',
    '-loglevel',
    'error',
    '-f',
    'concat',
    '-i',
    join(tmp, 'list.txt'),
    '-vf',
    `fps=${fps}`,
    '-c:v',
    'libwebp_anim',
    '-loop',
    '0',
    '-quality',
    quality,
    '-compression_level',
    '6',
    out,
  ],
  { stdio: 'inherit' },
)
rmSync(tmp, { recursive: true, force: true })
console.log(`wrote ${out}: ${total} frames at ${fps} fps, ${seconds.toFixed(1)} s`)
