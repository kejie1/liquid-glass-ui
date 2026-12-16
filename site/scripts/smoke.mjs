#!/usr/bin/env node
/**
 * Smoke test of the assembled Pages artifact, served under /liquid-glass-ui/ like GitHub Pages:
 * every docs page and preview frame opens in Chromium without page errors, console errors or a
 * failed example (a few also in dark mode), the old Storybook and Next.js guide links redirect, and the registry,
 * llms files and Storybook are where they always were.
 *
 *   node site/scripts/smoke.mjs [dir=_site]
 */
/* global document */
import { createServer } from 'node:http'
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const root = fileURLToPath(new URL('../..', import.meta.url))
const dir = resolve(process.argv[2] ?? join(root, '_site'))
const BASE = '/liquid-glass-ui'
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
}
const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost')
  if (!url.pathname.startsWith(`${BASE}/`) && url.pathname !== BASE) return res.writeHead(404).end()
  let file = normalize(join(dir, decodeURIComponent(url.pathname.slice(BASE.length))))
  if (file !== dir && !file.startsWith(dir + sep)) return res.writeHead(403).end()
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file)) return res.writeHead(404).end('Not found')
  res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' })
  createReadStream(file).pipe(res)
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const origin = `http://127.0.0.1:${server.address().port}`
const site = origin + BASE

const failures = []
const fail = (what) => failures.push(what)

// Files that keep their URLs.
for (const [path, check] of [
  ['/r/registry.json', (t) => JSON.parse(t).items.length > 0],
  ['/r/button.json', (t) => JSON.parse(t).name === 'button'],
  ['/llms.txt', (t) => t.includes('/docs/components/')],
  ['/llms-full.txt', (t) => t.length > 1000],
  ['/storybook/index.html', (t) => t.includes('storybook')],
]) {
  const r = await fetch(site + path)
  const text = await r.text()
  if (!r.ok || !check(text)) fail(`${path}: ${r.status}`)
}

const meta = (lang) =>
  JSON.parse(
    readFileSync(
      join(root, 'site/content/docs', lang === 'zh' ? 'meta.zh.json' : 'meta.json'),
      'utf8',
    ),
  )
const components = JSON.parse(
  readFileSync(join(root, 'site/content/docs/components/meta.json'), 'utf8'),
).pages.filter((p) => !p.startsWith('---'))
const frames = JSON.parse(readFileSync(join(root, 'site/lib/generated/frames.json'), 'utf8'))
const jobs = []
for (const lang of ['en', 'zh']) {
  // The landing page, in both appearances.
  jobs.push({ url: `${site}/${lang}/` }, { url: `${site}/${lang}/`, theme: 'dark' })
  for (const p of meta(lang).pages)
    if (!p.startsWith('---') && !p.startsWith('...'))
      jobs.push({ url: `${site}/${lang}/docs/${p === 'index' ? '' : `${p}/`}` })
  for (const s of components) jobs.push({ url: `${site}/${lang}/docs/components/${s}/` })
  for (const f of frames) jobs.push({ url: `${site}/${lang}/preview/${f.file}/${f.story}/` })
}
for (const s of ['button', 'dialog', 'date-picker', 'slider', 'list', 'toast'])
  for (const lang of ['en', 'zh'])
    jobs.push({ url: `${site}/${lang}/docs/components/${s}/`, theme: 'dark' })
const total = jobs.length

const browser = await chromium.launch()
async function worker() {
  const contexts = {}
  while (jobs.length) {
    const { url, theme = 'light' } = jobs.shift()
    contexts[theme] ??= await browser.newContext({ colorScheme: theme })
    const page = await contexts[theme].newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message.split('\n')[0]))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().split('\n')[0])
    })
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`)
    })
    try {
      const r = await page.goto(url, { waitUntil: 'load' })
      if (!r?.ok()) errors.push(`HTTP ${r?.status()}`)
      await page
        .waitForFunction(() => !/Loading…|加载中…/.test(document.body.innerText), null, {
          timeout: 20000,
        })
        .catch(() => errors.push('an example never finished loading'))
      const failed = await page.evaluate(
        () =>
          (document.body.innerText.match(/This example failed to render|这个示例渲染失败/g) ?? [])
            .length,
      )
      if (failed) errors.push(`${failed} example(s) failed to render`)
    } catch (e) {
      errors.push(e.message.split('\n')[0])
    }
    if (errors.length) fail(`${theme} ${url}\n    ${[...new Set(errors)].join('\n    ')}`)
    await page.close()
  }
}
await Promise.all(Array.from({ length: 4 }, worker))

// Redirects from the root.
const page = await browser.newPage()
await page.goto(`${site}/?path=/docs/actions-button--docs`)
await page
  .waitForURL(/\/storybook\/\?path=\/docs\/actions-button--docs/, { timeout: 10000 })
  .catch(() => fail(`/?path= did not redirect to Storybook (at ${page.url()})`))
await page.goto(`${site}/`)
await page
  .waitForURL(/\/(en|zh)\/$/, { timeout: 10000 })
  .catch(() => fail(`/ did not redirect to the landing page (at ${page.url()})`))
// An old root link with an #anchor still lands on the docs introduction.
await page.goto(`${site}/#features`)
await page
  .waitForURL(/\/(en|zh)\/docs\/#features$/, { timeout: 10000 })
  .catch(() => fail(`/#features did not redirect to the docs (at ${page.url()})`))
// The Next.js guide moved into Installation; its old URLs land on that section. Without a
// language prefix it picks one the way the root does.
await page.goto(`${site}/docs/nextjs/`)
await page
  .waitForURL(/\/(en|zh)\/docs\/installation\/#nextjs$/, { timeout: 10000 })
  .catch(() => fail(`/docs/nextjs/ did not redirect to Installation (at ${page.url()})`))
for (const lang of ['en', 'zh']) {
  await page.goto(`${site}/${lang}/docs/nextjs/`)
  await page
    .waitForURL(new RegExp(`/${lang}/docs/installation/#nextjs$`), { timeout: 10000 })
    .catch(() => fail(`/${lang}/docs/nextjs/ did not redirect to Installation (at ${page.url()})`))
  if (!(await page.locator('#nextjs').count())) fail(`/${lang}/docs/installation/ has no #nextjs`)
}
await browser.close()
server.close()

if (failures.length) {
  console.error(`docs site smoke: ${failures.length} problem(s)\n${failures.join('\n')}`)
  process.exit(1)
}
console.log(
  `docs site smoke: ${total} pages and frames, redirects, registry, llms and Storybook OK`,
)
