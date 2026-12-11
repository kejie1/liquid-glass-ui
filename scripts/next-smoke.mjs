/* global document, getComputedStyle */
// End-to-end test of the Next.js (App Router) support. Two modes:
//
//   node scripts/next-smoke.mjs example [--dev] [--screenshot out.png]
//       Builds the library, installs it into examples/nextjs as a packed copy, runs
//       `next build` and `next start` (or `next dev`) and checks the page in Chromium.
//   node scripts/next-smoke.mjs copy [workdir] [--screenshot out.png]
//       Scaffolds a fresh app with create-next-app, runs the CLI's `init` and `add`, builds it
//       and runs the same checks. The app never installs the liquid-glass-elements package.
//   node scripts/next-smoke.mjs compat --next 14 [workdir]
//       The compatibility matrix: the example's pages in a fresh app on an older Next.js (14 with
//       React 18.3, 15 with React 19), with the packed tarball (npm pack) installed, then
//       `next build`, `next start` and the same checks.
//
// The check: the server-rendered HTML has the content; in Chromium (in three time zones) there
// are no console errors or warnings (React reports hydration mismatches there), the glass
// refracts, the controls work, and the DatePicker shows the same day everywhere.
import { execFileSync, spawn } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const repo = fileURLToPath(new URL('..', import.meta.url))
const args = process.argv.slice(2)
const mode = args[0]
if (!['example', 'copy', 'compat'].includes(mode)) {
  console.error(
    'usage: node scripts/next-smoke.mjs <example|copy|compat --next 14|15> [--dev] [--screenshot out.png]',
  )
  process.exit(2)
}
const flag = (name) => {
  const i = args.indexOf(name)
  return i === -1 ? null : (args[i + 1] ?? true)
}
const dev = args.includes('--dev')
const shot = flag('--screenshot')
const nextMajor = String(flag('--next') ?? '')
const work = resolve(
  args
    .slice(1)
    .find((a, i, all) => !a.startsWith('--') && !['--screenshot', '--next'].includes(all[i - 1])) ??
    join(tmpdir(), `liquid-glass-next-${mode}${nextMajor}`),
)
const win = process.platform === 'win32'
const port = mode === 'example' ? 4411 : mode === 'copy' ? 4412 : 4420 + Number(nextMajor)

// What each compat app runs. TypeScript 5: Next 14 and 15 type-check with its compiler API.
const COMPAT = {
  14: { next: '^14.2.0', react: '^18.3.1', types: '^18.3.0' },
  15: { next: '^15.5.0', react: '^19.0.0', types: '^19.0.0' },
}

function run(cmd, cmdArgs, cwd) {
  console.log(`\n$ ${cmd} ${cmdArgs.join(' ')}`)
  execFileSync(cmd, cmdArgs, { cwd, stdio: 'inherit', shell: win })
}

let app
if (mode === 'example') {
  app = join(repo, 'examples/nextjs')
  if (!existsSync(join(repo, 'dist/index.js'))) run('npm', ['run', 'build'], repo)
  // A fresh copy of the library each time: install-links packs it, so a stale copy would stay.
  rmSync(join(app, 'node_modules/liquid-glass-elements'), { recursive: true, force: true })
  run('npm', ['install', '--no-audit', '--no-fund'], app)
} else if (mode === 'compat') {
  const v = COMPAT[nextMajor]
  if (!v) throw new Error(`--next must be one of ${Object.keys(COMPAT).join(', ')}`)
  rmSync(work, { recursive: true, force: true })
  mkdirSync(work, { recursive: true })
  if (!existsSync(join(repo, 'dist/index.js'))) run('npm', ['run', 'build'], repo)
  const packed = JSON.parse(
    execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', work], {
      cwd: repo,
      encoding: 'utf8',
      shell: win,
    }),
  )[0].filename
  app = join(work, 'app')
  cpSync(join(repo, 'examples/nextjs/app'), join(app, 'app'), { recursive: true })
  for (const f of ['postcss.config.mjs', 'tsconfig.json'])
    cpSync(join(repo, 'examples/nextjs', f), join(app, f))
  // next.config.ts needs Next 15; the example's only option (turbopack.root) is not needed here.
  writeFileSync(join(app, 'next.config.mjs'), 'export default {}\n')
  const example = JSON.parse(readFileSync(join(repo, 'examples/nextjs/package.json'), 'utf8'))
  const pkg = {
    name: `liquid-glass-next${nextMajor}-compat`,
    private: true,
    scripts: example.scripts,
    dependencies: {
      'liquid-glass-elements': `file:../${packed}`,
      next: v.next,
      react: v.react,
      'react-dom': v.react,
    },
    devDependencies: {
      '@tailwindcss/postcss': example.devDependencies['@tailwindcss/postcss'],
      tailwindcss: example.devDependencies.tailwindcss,
      '@types/node': example.devDependencies['@types/node'],
      '@types/react': v.types,
      '@types/react-dom': v.types,
      typescript: '^5.9.0',
    },
  }
  writeFileSync(join(app, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`)
  run('npm', ['install', '--no-audit', '--no-fund'], app)
  const installed = (n) =>
    JSON.parse(readFileSync(join(app, 'node_modules', n, 'package.json'), 'utf8')).version
  console.log(`\nNext.js ${installed('next')}, React ${installed('react')}`)
} else {
  rmSync(work, { recursive: true, force: true })
  mkdirSync(work, { recursive: true })
  run(
    'npx',
    [
      '--yes',
      'create-next-app@latest',
      'app',
      '--ts',
      '--tailwind',
      '--app',
      '--no-src-dir',
      '--import-alias',
      '@/*',
      '--use-npm',
      '--disable-git',
      '--yes',
    ],
    work,
  )
  app = join(work, 'app')
  writeCopyApp()
  if (existsSync(join(app, 'node_modules/liquid-glass-elements')))
    throw new Error('liquid-glass-elements got installed')
}

/** The example's pages, importing the copied source instead of the package. */
function writeCopyApp() {
  const cli = join(repo, 'cli/index.mjs')
  const dir = '@/components/liquid-glass'
  const example = (name) => readFileSync(join(repo, 'examples/nextjs/app', name), 'utf8')
  const swap = (name, replacements) => {
    let text = example(name)
    for (const [from, to] of replacements) {
      if (!from.test(text)) throw new Error(`${name}: ${from} not found`)
      text = text.replace(from, to)
    }
    writeFileSync(join(app, 'app', name), text)
  }
  // The example's stylesheet without its package imports; the CLI adds its own.
  const css = example('globals.css')
    .split('\n')
    .filter((l) => !l.startsWith('@import'))
    .join('\n')
  writeFileSync(join(app, 'app/globals.css'), `@import 'tailwindcss';\n${css}`)
  run('node', [cli, 'init', '--yes', '--css', 'app/globals.css', '--alias', dir], app)
  run(
    'node',
    [cli, 'add', 'button', 'dialog', 'select', 'date-picker', 'tabs', 'table', '--install'],
    app,
  )
  // One stylesheet, from `init`; `add` copied TypeScript only.
  {
    const css = readdirSync(join(app, 'components/liquid-glass'), { recursive: true })
      .map((f) => String(f).replaceAll('\\', '/'))
      .filter((f) => f.endsWith('.css'))
    if (css.join() !== 'styles/liquid-glass.css')
      throw new Error(`expected exactly styles/liquid-glass.css, the CLI copied: ${css.join(', ')}`)
    console.log('copied CSS: 1 file (styles/liquid-glass.css)')
  }
  swap('layout.tsx', [
    [
      /import \{ ThemeProvider, ThemeScript \} from 'liquid-glass-elements'\nimport 'liquid-glass-elements\/styles.css'\n/,
      `import { ThemeProvider, ThemeScript } from '${dir}/theme'\n`,
    ],
  ])
  swap('page.tsx', [
    [
      /import \{[^}]*\} from 'liquid-glass-elements'\n/,
      `import { Button } from '${dir}/Button'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '${dir}/Dialog'
import { DatePicker } from '${dir}/DatePicker'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '${dir}/Select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '${dir}/Table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '${dir}/Tabs'
`,
    ],
    [
      /import \{ buttonVariants, sortRows \} from 'liquid-glass-elements\/utils'\n/,
      `import { buttonVariants } from '${dir}/Button/variants'
import { sortRows } from '${dir}/Table/sort'
`,
    ],
  ])
  swap('interactive.tsx', [
    [
      /import \{ Button, DatePicker, toast, Toaster, useTheme \} from 'liquid-glass-elements'\n/,
      `import { Button } from '${dir}/Button'\nimport { DatePicker } from '${dir}/DatePicker'\nimport { useTheme } from '${dir}/theme'\n`,
    ],
    [/ onClick=\{\(\) => toast\('Saved'\)\}/, ''],
    [/\n\s*<Toaster \/>/, ''],
  ])
}

if (!dev) run('npx', ['next', 'build'], app)
const server = spawn('npx', ['next', dev ? 'dev' : 'start', '-p', String(port)], {
  cwd: app,
  shell: win,
  stdio: 'ignore',
  detached: !win,
})
let failure = null
const fail = (m) => (failure ??= m)
try {
  const url = `http://localhost:${port}/`
  let html = ''
  for (let i = 0; i < 120; i++) {
    try {
      const res = await fetch(url)
      if (res.ok) {
        html = await res.text()
        break
      }
    } catch {
      // not listening yet
    }
    await new Promise((r) => setTimeout(r, 1000))
  }
  // Server-rendered, before any JavaScript runs.
  // (Newer ICU writes a narrow no-break space before AM / PM.)
  const plain = html.replace(/[\u202f\u00a0]/g, ' ')
  for (const needle of [
    'Continue',
    'Dec 10, 2026',
    'Ada',
    'lg-theme',
    // `timeZone`: the same text whatever zone the server runs in.
    'Dec 9, 2026, 7:30 PM', // 2026-12-10T00:30Z in New York
    'Dec 10, 2026, 9:30 AM', // wall-clock time in Kiritimati
  ])
    if (!plain.includes(needle)) fail(`the server-rendered HTML has no "${needle}"`)

  const browser = await chromium.launch()

  // No theme flash: on a dark system the very first paint is dark. The page's JavaScript is
  // blocked, so this is what ThemeScript (inline, in <head>) and the server HTML do alone.
  {
    const context = await browser.newContext({ colorScheme: 'dark' })
    const page = await context.newPage()
    await page.route(/\/_next\/static\/.*\.js/, (route) => route.abort())
    await page.goto(url, { waitUntil: 'domcontentloaded' })
    const first = await page.evaluate(() => {
      const td = document.querySelector('td')
      const rgb = (td ? getComputedStyle(td).color : '').match(/[\d.]+/g)?.map(Number) ?? []
      return {
        theme: document.documentElement.getAttribute('data-theme'),
        scheme: getComputedStyle(document.documentElement).colorScheme,
        ink: rgb.length ? (rgb[0] + rgb[1] + rgb[2]) / 3 : -1,
        hydrated: !!document.querySelector('[data-glass]:not(html)'),
      }
    })
    console.log(`[dark, no JS] first paint: ${JSON.stringify(first)}`)
    if (first.theme !== 'dark' || first.scheme !== 'dark')
      fail('[dark] <html> is not dark before hydration (theme flash)')
    // Light ink on dark material (values are 0-255 for rgb(), 0-1 for color()).
    if (!(first.ink > 0.6 && (first.ink <= 1 || first.ink > 150)))
      fail(`[dark] table text is not light before hydration: ${first.ink}`)
    await context.close()

    // With JavaScript: hydrates as dark without a warning; the choice is stored and kept.
    const live = await browser.newContext({ colorScheme: 'dark' })
    const p2 = await live.newPage()
    const messages = []
    p2.on('pageerror', (e) => messages.push(`pageerror: ${e.message}`))
    p2.on('console', (m) => {
      if (['error', 'warning'].includes(m.type())) messages.push(`${m.type()}: ${m.text()}`)
    })
    await p2.goto(url, { waitUntil: 'networkidle' })
    await p2.locator('.lg-theme[data-theme="dark"]').first().waitFor()
    await p2.getByRole('button', { name: 'Light mode' }).click()
    await p2.locator('html[data-theme="light"]').waitFor()
    await p2.reload({ waitUntil: 'domcontentloaded' })
    const kept = await p2.evaluate(() => document.documentElement.getAttribute('data-theme'))
    if (kept !== 'light') fail(`[dark] the stored choice was not applied before paint: ${kept}`)
    await p2.waitForLoadState('networkidle')
    if (messages.length) {
      console.log(`[dark] console output:\n  ${messages.join('\n  ')}`)
      fail('[dark] the browser console is not clean')
    }
    await live.close()
  }
  for (const timezoneId of ['UTC', 'America/Los_Angeles', 'Pacific/Auckland']) {
    const context = await browser.newContext({
      timezoneId,
      locale: 'en-US',
      viewport: { width: 1000, height: 900 },
    })
    const page = await context.newPage()
    const messages = []
    page.on('pageerror', (e) => messages.push(`pageerror: ${e.message}`))
    page.on('console', (m) => {
      if (['error', 'warning'].includes(m.type())) messages.push(`${m.type()}: ${m.text()}`)
    })
    await page.goto(url, { waitUntil: 'networkidle' })
    await page.waitForTimeout(800)
    const where = `[${timezoneId}]`
    if (shot && timezoneId === 'UTC')
      await page.screenshot({ path: resolve(String(shot).replace(/\.png$/, '-page.png')) })
    const refract = await page.locator('.liqui-glass--refract').count()
    console.log(`${where} refracting glass surfaces: ${refract}`)
    if (refract < 1) fail(`${where} no refracting glass (.liqui-glass--refract)`)
    if (!(await page.getByRole('button', { name: 'Dec 10, 2026' }).count()))
      fail(`${where} the DatePicker does not show Dec 10, 2026`)
    // `timeZone`: the same text for the same instant, in every browser zone (no hydration
    // mismatch is also what the clean console below is for).
    if (!(await page.getByRole('button', { name: /Dec 9, 2026,? 7:30\sPM/ }).count()))
      fail(`${where} the New York DatePicker does not show Dec 9, 2026, 7:30 PM`)
    if (
      !(await page
        .getByRole('button', { name: /Launch in Kiritimati.*Dec 10, 2026,? 9:30\sAM/ })
        .count())
    )
      fail(`${where} the Kiritimati DatePicker does not show Dec 10, 2026, 9:30 AM`)
    const prominent = await page
      .getByRole('button', { name: 'Continue' })
      .evaluate((el) => el.ownerDocument.defaultView.getComputedStyle(el).backgroundColor)
    console.log(`${where} prominent fill: ${prominent}`)
    if (prominent === 'rgba(0, 0, 0, 0)') fail(`${where} the stylesheet did not load`)

    // Tabs, Table, Select, the dialog and the calendar all work after hydration.
    await page.getByRole('tab', { name: 'About' }).click()
    await page.getByText('Rendered on the server').waitFor()
    await page.getByRole('tab', { name: 'People' }).click()
    const first = await page.getByRole('row').nth(1).innerText()
    if (!first.startsWith('Ada')) fail(`${where} the table is not sorted: ${first}`)
    await page.getByRole('combobox', { name: 'Fruit' }).click()
    await page.getByRole('option', { name: 'Pear' }).click()
    await page.getByRole('combobox', { name: 'Fruit' }).filter({ hasText: 'Pear' }).waitFor()
    await page.getByRole('button', { name: 'Open dialog' }).click()
    await page.getByRole('dialog', { name: 'Hello from the server' }).waitFor()
    await page.waitForTimeout(1000)
    if (shot && timezoneId === 'UTC') await page.screenshot({ path: resolve(shot) })
    await page.keyboard.press('Escape')
    await page.getByRole('dialog').waitFor({ state: 'detached' })
    await page.getByRole('button', { name: 'Pick a day' }).click()
    await page.locator('[data-today]').first().waitFor()
    await page.locator('.lg-calendar button[tabindex="0"]').first().click()
    const picked = await page.getByTestId('picked').innerText()
    if (picked === 'nothing picked')
      fail(`${where} picking a day did not update the client component`)
    console.log(`${where} picked: ${picked}`)

    // `timeZone`: "today" in the calendar is the day it is in that zone, not in the browser's.
    const todayIn = (timeZone, options) =>
      new Intl.DateTimeFormat('en-US', { timeZone, ...options })
    const longDay = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
    await page.getByRole('button', { name: /Today in Kiritimati/ }).click()
    const kiritimati = await page
      .locator('.lg-datepicker-popover[data-state="open"] [data-today]')
      .first()
      .getAttribute('aria-label')
    const wantKiritimati = `${todayIn('Pacific/Kiritimati', longDay).format(new Date())}, Today`
    console.log(`${where} Kiritimati today: ${kiritimati}`)
    if (kiritimati !== wantKiritimati)
      fail(`${where} today in Kiritimati is "${kiritimati}", expected "${wantKiritimati}"`)
    await page.keyboard.press('Escape')
    await page.locator('.lg-datepicker-popover[data-state="open"]').waitFor({ state: 'detached' })
    // A picked day keeps the wall-clock time and reports the instant with the zone's offset.
    await page.getByRole('button', { name: /Zoned day/ }).click()
    await page.locator('.lg-datepicker-popover[data-state="open"] [data-today]').first().click()
    const wantDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(
      new Date(),
    )
    const zoned = await page.getByTestId('zoned-iso').innerText()
    console.log(`${where} zoned: ${zoned}`)
    if (zoned !== `${wantDay}T09:30:00+05:30`)
      fail(`${where} picked "${zoned}", expected ${wantDay}T09:30:00+05:30`)
    if (messages.length) {
      console.log(`${where} console output:\n  ${messages.join('\n  ')}`)
      fail(`${where} the browser console is not clean (hydration warnings or errors)`)
    }
    await context.close()
  }
  await browser.close()
} finally {
  // npx starts next as a child: stop the whole process group.
  if (win) server.kill()
  else process.kill(-server.pid)
}
if (failure) {
  console.error(`\nFAILED: ${failure}`)
  process.exit(1)
}
console.log(
  `\nOK: Next.js ${mode}${nextMajor ? ` ${nextMajor}` : ''}${dev ? ' (dev)' : ''} renders, hydrates and works.`,
)
