/* global document */
// Runs axe-core over every story of the static Storybook and prints violations by rule.
//
//   npm run build-storybook && node scripts/a11y-audit.mjs [--themes light,dark] [--globals "contrast:more"]
//                                                          [--out a11y-results/name.json] [--filter text]
//
// Chromium only. Pass Storybook globals (e.g. `glass:off;contrast:more`) to audit a mode.
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { chromium } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > 0 ? process.argv[i + 1] : fallback
}
const themes = arg('themes', 'light,dark').split(',')
const extra = arg('globals', '')
const out = arg('out', '')
const filter = arg('filter', '')
const port = Number(arg('port', '6009'))
const dir = arg('dir', 'storybook-static')

const server = spawn(process.execPath, ['scripts/serve-static.mjs', dir, String(port)], {
  stdio: 'ignore',
})
await new Promise((r) => setTimeout(r, 800))
const base = `http://127.0.0.1:${port}`
// Rules about a whole page (landmarks, a level-one heading) mean nothing for a component in
// isolation, so they are off; every other WCAG 2.2 A/AA and best-practice rule runs.
const PAGE_RULES = ['region', 'landmark-one-main', 'page-has-heading-one', 'heading-order']
const index = await (await fetch(`${base}/index.json`)).json()
const ids = Object.values(index.entries)
  .filter((e) => e.type === 'story' && e.id.includes(filter))
  .map((e) => e.id)

const browser = await chromium.launch({ channel: process.env.PW_CHROMIUM_CHANNEL || undefined })
const results = []
const queue = ids.flatMap((id) => themes.map((theme) => ({ id, theme })))
async function worker() {
  const context = await browser.newContext({ viewport: { width: 900, height: 720 } })
  const page = await context.newPage()
  for (let job; (job = queue.shift());) {
    const globals = `theme:${job.theme}${extra ? ';' + extra : ''}`
    try {
      await page.goto(`${base}/iframe.html?id=${job.id}&viewMode=story&globals=${globals}`)
      await page.waitForFunction(() => document.querySelector('#storybook-root')?.childElementCount)
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(500)
      let r
      for (let attempt = 0; ; attempt++) {
        try {
          r = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
            .disableRules(PAGE_RULES)
            .exclude('.sb-show-errordisplay')
            .analyze()
          break
        } catch (e) {
          // Storybook's own a11y addon may be running axe on the same page; wait and retry.
          if (attempt > 4 || !/already running/.test(String(e))) throw e
          await page.waitForTimeout(400)
        }
      }
      results.push({
        ...job,
        violations: r.violations.map((v) => ({
          rule: v.id,
          impact: v.impact,
          nodes: v.nodes.length,
          targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
          summary: v.nodes[0]?.failureSummary?.split('\n').slice(0, 3).join(' | '),
        })),
        incomplete: r.incomplete.map((v) => ({ rule: v.id, nodes: v.nodes.length })),
      })
    } catch (e) {
      results.push({ ...job, error: String(e).slice(0, 200), violations: [], incomplete: [] })
    }
  }
  await context.close()
}
await Promise.all(Array.from({ length: 4 }, worker))
await browser.close()
server.kill()

const byRule = {}
for (const r of results)
  for (const v of r.violations) {
    const b = (byRule[v.rule] ??= { impact: v.impact, stories: new Set(), nodes: 0 })
    b.stories.add(`${r.id}@${r.theme}`)
    b.nodes += v.nodes
  }
const rows = Object.entries(byRule)
  .map(([rule, b]) => ({ rule, impact: b.impact, stories: b.stories.size, nodes: b.nodes }))
  .sort((a, b) => b.nodes - a.nodes)
console.log(`${results.length} runs (${ids.length} stories × ${themes.length} themes)`)
console.log(`runs with violations: ${results.filter((r) => r.violations.length).length}`)
console.log(`runs with errors: ${results.filter((r) => r.error).length}`)
console.table(rows)
if (out) {
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, JSON.stringify({ globals: extra, rows, results }, null, 1))
}
