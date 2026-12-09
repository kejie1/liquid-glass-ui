/* global window, document, requestAnimationFrame */
// Glass performance measurements on a phone-sized page (the Overview/Performance story).
//
//   npm run build-storybook && node scripts/perf.mjs [--label name] [--throttle 4,6] [--runs 3]
//                                                    [--glass full|lite|off|auto]
//
// Chromium only (CPU throttling and the metrics come from the DevTools protocol), 390×844 at
// DPR 3 with touch. Results are printed and written to perf-results/<label>.json.
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > 0 ? process.argv[i + 1] : fallback
}
const label = arg('label', 'run')
const throttles = arg('throttle', '4,6').split(',').map(Number)
const runs = Number(arg('runs', '3'))
const glass = arg('glass', '')
const story = arg('story', 'overview-performance--stress')
const port = Number(arg('port', '6008'))

const server = spawn(
  process.execPath,
  ['scripts/serve-static.mjs', arg('dir', 'storybook-static'), String(port)],
  {
    stdio: 'ignore',
  },
)
await new Promise((r) => setTimeout(r, 600))

const url =
  `http://127.0.0.1:${port}/iframe.html?id=${story}&viewMode=story` +
  `&globals=theme:light;wallpaper:valley${glass ? `;glass:${glass}` : ''}`

const browser = await chromium.launch()

function summarize(deltas) {
  const s = [...deltas].sort((a, b) => a - b)
  const q = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))] ?? 0
  const total = deltas.reduce((a, b) => a + b, 0)
  return {
    frames: deltas.length,
    fps: total ? (deltas.length * 1000) / total : 0,
    p50: q(0.5),
    p95: q(0.95),
    max: s.at(-1) ?? 0,
    jankPct: (100 * deltas.filter((d) => d > 25).length) / Math.max(1, deltas.length),
  }
}

async function once(rate) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  })
  const page = await context.newPage()
  await page.addInitScript(() => {
    window.__LQ_PERF__ = true
    window.__lt = []
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__lt.push({ at: e.startTime, ms: e.duration })
    }).observe({ type: 'longtask', buffered: true })
  })
  const cdp = await context.newCDPSession(page)
  await cdp.send('Performance.enable')
  await cdp.send('Emulation.setCPUThrottlingRate', { rate })
  await page.goto(url)
  await page.waitForSelector('[data-perf-page]')
  // Settle: let every first-paint map render (or not) and the long tasks drain.
  await page.waitForTimeout(Number(arg('settle', '4000')) * Math.max(1, rate / 4))

  const load = await page.evaluate(() => {
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0
    const s = window.__lqGlassStats?.() ?? {}
    const lt = window.__lt
    return {
      fcp,
      glassReady: Math.max(fcp, s.lastImageAt ?? 0),
      longTasks: lt.length,
      longTaskMs: lt.reduce((a, e) => a + e.ms, 0),
      stats: s,
    }
  })

  // Scroll the page by touch while recording frame intervals.
  await page.evaluate(() => {
    window.__frames = []
    window.__ltScrollStart = window.__lt.length
    let last = performance.now()
    const tick = (t) => {
      window.__frames.push(t - last)
      last = t
      if (!window.__stopFrames) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  // The compositor's own cost is not on the main thread (and CPU throttling does not touch it),
  // so the scroll is traced: each Display::DrawAndSwap is one frame drawn, its duration the
  // (software) compositor's draw time, its render passes mostly one per backdrop-filter layer.
  await browser.startTracing(page, { categories: ['viz', 'cc', 'benchmark'] })
  const gestureStart = Date.now()
  await cdp.send('Input.synthesizeScrollGesture', {
    x: 195,
    y: 640,
    yDistance: -2600,
    speed: 1400,
    gestureSourceType: 'mouse',
  })
  await cdp.send('Input.synthesizeScrollGesture', {
    x: 195,
    y: 240,
    yDistance: 2600,
    speed: 1400,
    gestureSourceType: 'mouse',
  })
  const gestureMs = Date.now() - gestureStart
  const trace = JSON.parse((await browser.stopTracing()).toString()).traceEvents
  const draws = trace.filter((e) => e.ph === 'X' && e.name === 'Display::DrawAndSwap')
  const drawMs = draws.map((e) => e.dur / 1000)
  const count = (name) => trace.filter((e) => e.ph === 'X' && e.name === name).length
  const mainMs = trace
    .filter((e) => e.ph === 'X' && e.name === 'ProxyMain::BeginMainFrame')
    .reduce((a, e) => a + e.dur / 1000, 0)
  const compositor = {
    framesDrawn: draws.length,
    frameRate: (draws.length * 1000) / gestureMs,
    drawMsAvg: drawMs.reduce((a, b) => a + b, 0) / Math.max(1, drawMs.length),
    drawMsP95: [...drawMs].sort((a, b) => a - b)[Math.floor(drawMs.length * 0.95)] ?? 0,
    renderPassesPerFrame: count('DirectRenderer::DrawRenderPass') / Math.max(1, draws.length),
    quadsPerFrame: count('SoftwareRenderer::DoDrawQuad') / Math.max(1, draws.length),
    mainFrameMs: mainMs,
  }
  const scroll = await page.evaluate(() => {
    window.__stopFrames = true
    const lt = window.__lt.slice(window.__ltScrollStart)
    return {
      frames: window.__frames.slice(2),
      longTasks: lt.length,
      longTaskMs: lt.reduce((a, e) => a + e.ms, 0),
    }
  })
  await page.waitForTimeout(800)
  const before = await page.evaluate(() => window.__lqGlassStats?.() ?? {})

  // Rotation-like resize churn: narrower, then back.
  await page.setViewportSize({ width: 375, height: 844 })
  await page.waitForTimeout(600)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(600)

  const after = await page.evaluate(() => {
    const s = window.__lqGlassStats?.() ?? {}
    const images = [...document.querySelectorAll('feImage')]
    return {
      stats: s,
      dom: {
        surfaces: document.querySelectorAll('.liqui-glass').length,
        refractLayers: document.querySelectorAll('.liqui-glass__refract').length,
        svgFilters: document.querySelectorAll('svg filter').length,
        feImages: images.length,
        feImageBytes: images.reduce((a, n) => a + (n.getAttribute('href')?.length ?? 0), 0),
        nodes: document.getElementsByTagName('*').length,
      },
    }
  })
  const metrics = Object.fromEntries(
    (await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
  )
  await context.close()
  return {
    load,
    scroll: {
      ...summarize(scroll.frames),
      longTasks: scroll.longTasks,
      longTaskMs: scroll.longTaskMs,
      ...compositor,
    },
    resize: {
      measures: (after.stats.measures ?? 0) - (before.measures ?? 0),
      sizeChanges: (after.stats.sizeChanges ?? 0) - (before.sizeChanges ?? 0),
      images: (after.stats.images ?? 0) - (before.images ?? 0),
    },
    end: { ...after.dom, ...after.stats, heapMB: metrics.JSHeapUsedSize / 1048576 },
  }
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}
const pick = (rs, path) => median(rs.map((r) => path.split('.').reduce((o, k) => o?.[k], r) ?? 0))

const out = { label, url, throttles: {} }
for (const rate of throttles) {
  const rs = []
  for (let i = 0; i < runs; i++) rs.push(await once(rate))
  const row = {}
  for (const path of [
    'load.fcp',
    'load.glassReady',
    'load.longTasks',
    'load.longTaskMs',
    'load.stats.images',
    'load.stats.imageMs',
    'load.stats.mapMs',
    'load.stats.specularMs',
    'load.stats.fieldSamples',
    'scroll.frameRate',
    'scroll.drawMsAvg',
    'scroll.drawMsP95',
    'scroll.renderPassesPerFrame',
    'scroll.mainFrameMs',
    'scroll.fps',
    'scroll.p95',
    'scroll.jankPct',
    'scroll.longTasks',
    'scroll.longTaskMs',
    'resize.measures',
    'resize.sizeChanges',
    'resize.images',
    'end.images',
    'end.imageMs',
    'end.measures',
    'end.filters',
    'end.svgFilters',
    'end.feImages',
    'end.feImageBytes',
    'end.imageCacheEntries',
    'end.imageCacheBytes',
    'end.pinnedImages',
    'end.surfaces',
    'end.refractLayers',
    'end.heapMB',
  ])
    row[path] = Math.round(pick(rs, path) * 10) / 10
  out.throttles[rate] = { median: row, runs: rs }
  console.log(`\n${label} @ ${rate}x CPU (median of ${runs})`)
  console.table(row)
}
mkdirSync('perf-results', { recursive: true })
writeFileSync(`perf-results/${label}.json`, JSON.stringify(out, null, 2))
await browser.close()
server.kill()
