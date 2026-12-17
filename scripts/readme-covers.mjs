/* global document, Image, FileReader */
// Set SITE_URL to the exported site root including any base path, e.g.
// http://localhost:6075/liquid-glass-ui/. CHROME_PATH can point to a local Chrome installation.
// For a standalone HTML preview, PREVIEW_URL accepts a file path or URL.
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const { CHROME_PATH, PREVIEW_URL, SITE_URL = 'http://localhost:6075/' } = process.env
const out = new URL('../docs/assets/', import.meta.url)

function address(lang, theme) {
  if (!PREVIEW_URL) return new URL(lang + '/', SITE_URL.replace(/\/?$/, '/'))
  const url = /^(https?|file):/i.test(PREVIEW_URL)
    ? new URL(PREVIEW_URL)
    : pathToFileURL(PREVIEW_URL)
  url.search = `?lang=${lang}&cover&theme=${theme}`
  return url
}

const cover = `
  html body .stage { height:600px !important; min-height:0 !important; }
  html body .stage :is(header, .caption, .intro p, .actions) { display:none !important; }
  html body .stage .intro { top:13% !important; }
  html body .stage .intro h1 { font-size:85px !important; }
  html body .stage .editor {
    top:68% !important;
    transform:translate(-50%, -50%) scale(1.46) !important;
  }
`

async function encodeWebP(png) {
  const image = new Image()
  image.src = 'data:image/png;base64,' + png
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  canvas.getContext('2d').drawImage(image, 0, 0)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.96))
  if (blob?.type !== 'image/webp') throw new Error('WebP encoding failed')
  const reader = new FileReader()
  return new Promise((resolve, reject) => {
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

async function capture(browser, lang, theme) {
  const page = await browser.newPage({
    viewport: { width: 1400, height: 600 },
    deviceScaleFactor: 1.5,
    reducedMotion: 'reduce',
    colorScheme: theme,
  })
  try {
    await page.goto(address(lang, theme).href)
    await page.addStyleTag({ content: cover })
    const stage = page.locator('.stage')
    await page.waitForFunction((isDark) => {
      const heading = document.querySelector('.stage .intro h1')
      return (
        heading?.textContent.trim() === 'Liquid Glass' &&
        Boolean(heading.closest('.night')) === isDark
      )
    }, theme === 'dark')
    await stage.locator('.intro h1').waitFor()
    await stage.locator('.editor [role="slider"]').waitFor()
    await stage.locator('.photo .flow[data-renderer]').first().waitFor({ state: 'attached' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(1200) // Let the glass engine finish its displacement maps.
    const png = await stage.screenshot({ animations: 'disabled' })
    const webp = await page.evaluate(encodeWebP, png.toString('base64'))
    const name = `landing-${lang}-${theme}.webp`
    await writeFile(new URL(name, out), Buffer.from(webp, 'base64'))
    console.log(name)
  } finally {
    await page.close()
  }
}

await mkdir(out, { recursive: true })
const browser = await chromium.launch({ executablePath: CHROME_PATH || undefined })
try {
  for (const lang of ['en', 'zh']) {
    for (const theme of ['light', 'dark']) await capture(browser, lang, theme)
  }
} finally {
  await browser.close()
}
