/* global document, Image, OffscreenCanvas, FileReader */
// Renders the Storybook introduction image: the docs landing page (`/en/`), photographed in light and in dark and
// laid side by side with a small gap, as one 2560 px wide WebP with transparent corners.
//
//   cd site && DOCS_BASE_PATH= npm run build          # a root build: no /liquid-glass-ui prefix
//   node scripts/serve-static.mjs site/out 6075 &
//   SITE_URL=http://localhost:6075/en/ node scripts/hero.mjs     # -> docs/assets/hero.webp
//
// Needs Playwright's Chromium (the blur and refraction do not render in headless Firefox) and
// ffmpeg with libwebp on the PATH. WEBP_QUALITY=92 tunes the encode, ORB_SECONDS=12 picks the
// moment of the drifting wallpaper.
import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const url = process.env.SITE_URL ?? 'http://localhost:6075/en/'
const quality = process.env.WEBP_QUALITY ?? '92'
const orbTime = Number(process.env.ORB_SECONDS ?? 12) * 1000 // where the drifting orbs are frozen
const outDir = fileURLToPath(new URL('../docs/assets/', import.meta.url))
const W = 1280 // viewport width: the three-column desktop layout
const CROP = 1500 // CSS px of the page to keep: nav, hero and the live component showcase
const GAP = 40 // device px between the panels
const OUT = 2560 // output width, device px
const RADIUS = 36

const browser = await chromium.launch()
async function shoot(scheme) {
  const context = await browser.newContext({
    viewport: { width: W, height: CROP },
    deviceScaleFactor: 2,
    colorScheme: scheme,
  })
  const page = await context.newPage()
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(3500) // the glass engine builds its displacement maps
  // The wallpaper's orbs drift; freeze them at one chosen moment so the picture can be redone.
  await page.evaluate(
    (t) =>
      document.getAnimations().forEach((a) => {
        a.pause()
        a.currentTime = t
      }),
    orbTime,
  )
  await page.waitForTimeout(800)
  const png = await page.screenshot()
  await context.close()
  return png.toString('base64')
}
const light = await shoot('light')
const dark = await shoot('dark')

// Scale each shot to half the output width and round its corners, on a transparent canvas.
const page = await (await browser.newContext()).newPage()
const composed = await page.evaluate(
  async ({ shots, OUT, GAP, RADIUS }) => {
    const load = (b64) =>
      new Promise((resolve) => {
        const img = new Image()
        img.onload = () => resolve(img)
        img.src = `data:image/png;base64,${b64}`
      })
    const [a, b] = await Promise.all(shots.map(load))
    const pw = (OUT - GAP) / 2
    const ph = Math.round((a.height * pw) / a.width)
    const canvas = new OffscreenCanvas(OUT, ph)
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ;[a, b].forEach((img, i) => {
      const x = i * (pw + GAP)
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(x, 0, pw, ph, RADIUS)
      ctx.clip()
      ctx.drawImage(img, x, 0, pw, ph)
      ctx.restore()
    })
    const blob = await canvas.convertToBlob({ type: 'image/png' })
    return await new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result).split(',')[1])
      reader.readAsDataURL(blob)
    })
  },
  { shots: [light, dark], OUT, GAP, RADIUS },
)
await browser.close()

mkdirSync(outDir, { recursive: true })
const tmp = mkdtempSync(join(tmpdir(), 'lg-hero-'))
const png = join(tmp, 'hero.png')
writeFileSync(png, Buffer.from(composed, 'base64'))
if (process.env.KEEP_PNG) writeFileSync(process.env.KEEP_PNG, Buffer.from(composed, 'base64'))
const out = join(outDir, 'hero.webp')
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
    quality,
    '-compression_level',
    '6',
    '-pix_fmt',
    'yuva420p',
    out,
  ],
  { stdio: 'inherit' },
)
rmSync(tmp, { recursive: true, force: true })
console.log('wrote', out)
