/* global document, getComputedStyle */
// End-to-end test of the shadcn registry: a fresh shadcn-initialised app (Vite by default, or
// Next.js with --framework next), `npx shadcn@latest add <url>` for Dialog, DatePicker, Select and
// Sheet from the registry this repository generates (served from localhost), then build it,
// run it and use the components in Chromium. The app never installs liquid-glass-elements.
//
//   node scripts/shadcn-smoke.mjs [workdir] [--framework vite|next] [--screenshot out.png]
//                                 [--registry https://kejie1.github.io/liquid-glass-ui]
//
// With --registry the files are fetched from that site instead of the local build (the live check
// after a deploy). Keep the workdir outside this repository so a forgotten dependency is not
// found in its node_modules.
import { spawn } from 'node:child_process'
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const repo = fileURLToPath(new URL('..', import.meta.url))
const args = process.argv.slice(2)
const flag = (name) => {
  const i = args.indexOf(name)
  return i === -1 ? null : (args[i + 1] ?? true)
}
const framework = flag('--framework') ?? 'vite'
if (!['vite', 'next'].includes(framework)) throw new Error('--framework is vite or next')
const live = flag('--registry')
const positional = args.find((a, i) => !a.startsWith('--') && !String(args[i - 1]).startsWith('--'))
const work = resolve(positional ?? join(tmpdir(), `liquid-glass-shadcn-${framework}`))
const app = join(work, 'app')
const shot = flag('--screenshot')
const win = process.platform === 'win32'
const SHADCN = process.env.SHADCN_VERSION ?? 'latest'

// Async on purpose: the registry is served by this very process, so it must stay free to answer
// while the shadcn CLI runs.
function run(cmd, cmdArgs, cwd = app, env = {}) {
  console.log(`\n$ ${cmd} ${cmdArgs.join(' ')}`)
  return new Promise((done, fail) => {
    const child = spawn(cmd, cmdArgs, {
      cwd,
      stdio: 'inherit',
      shell: win,
      env: { ...process.env, CI: '1', ...env },
    })
    child.on('error', fail)
    child.on('exit', (code) =>
      code === 0 ? done() : fail(new Error(`${cmd} ${cmdArgs.join(' ')} exited with ${code}`)),
    )
  })
}

rmSync(work, { recursive: true, force: true })
mkdirSync(work, { recursive: true })

// 1. The registry: this repository's build, served over HTTP (the CLI fetches URLs).
let origin = live
let server
if (!live) {
  const site = join(work, 'site')
  server = createServer((req, res) => {
    const file = join(site, decodeURIComponent(new URL(req.url, 'http://x').pathname))
    if (!file.startsWith(site) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404).end('not found')
      return
    }
    res.writeHead(200, { 'content-type': 'application/json' })
    createReadStream(file).pipe(res)
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  origin = `http://localhost:${server.address().port}`
  await run('node', [join(repo, 'scripts/registry.mjs'), '--out', site, '--base-url', origin], repo)
}
const reg = (name) => `${origin}/r/${name}.json`

// 2. A fresh shadcn project (the CLI's own template: Tailwind v4, the `@/` alias, shadcn theme).
await run(
  'npx',
  [
    '--yes',
    `shadcn@${SHADCN}`,
    'init',
    '-t',
    framework,
    '-b',
    'radix',
    '-p',
    'nova',
    '-n',
    'app',
    '-y',
    '--no-monorepo',
  ],
  work,
)

// The registry installs one stylesheet (in the base item) and components of TypeScript only.
const lgDir = () =>
  ['src/components/liquid-glass', 'components/liquid-glass']
    .map((d) => join(app, d))
    .find((d) => existsSync(d))
const cssFiles = () =>
  readdirSync(lgDir() ?? app, { recursive: true })
    .map((f) => String(f).replaceAll('\\', '/'))
    .filter((f) => f.endsWith('.css'))
const expectOneCss = (when) => {
  const css = cssFiles()
  if (css.join() !== 'styles/liquid-glass.css')
    throw new Error(`${when}: expected exactly styles/liquid-glass.css, found ${css.join(', ')}`)
  console.log(`${when}: 1 CSS file (${css[0]}) in ${lgDir()}`)
}

// 3. Add the components: three by URL, one by namespace (components.json `registries`).
await run('npx', ['--yes', `shadcn@${SHADCN}`, 'add', reg('dialog'), reg('date-picker'), '-y'])
expectOneCss('after add dialog, date-picker')
const cj = join(app, 'components.json')
const components = JSON.parse(readFileSync(cj, 'utf8'))
components.registries = { ...components.registries, '@liquid-glass': `${origin}/r/{name}.json` }
writeFileSync(cj, `${JSON.stringify(components, null, 2)}\n`)
await run('npx', [
  '--yes',
  `shadcn@${SHADCN}`,
  'add',
  '@liquid-glass/select',
  '@liquid-glass/sheet',
  '-y',
])
expectOneCss('after add select, sheet')

const demo = `'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogAction,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/liquid-glass/Dialog'
import { DatePicker } from '@/components/liquid-glass/DatePicker'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/liquid-glass/Select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/liquid-glass/Sheet'
import { ThemeProvider } from '@/components/liquid-glass/theme'

export default function Demo() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 10))
  return (
    <ThemeProvider>
      <main
        style={{
          minHeight: '100vh',
          padding: 48,
          display: 'grid',
          alignContent: 'start',
          gap: 24,
          background:
            'radial-gradient(at 18% 18%, #ff7ad9 0, transparent 42%), radial-gradient(at 82% 8%, #7af0ff 0, transparent 40%), radial-gradient(at 72% 78%, #ffe66d 0, transparent 42%), linear-gradient(160deg, #1f5a8f, #0b2236)',
        }}
      >
        <h1 className="text-3xl font-semibold">shadcn add, no package</h1>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <Button data-testid="shadcn-button">shadcn Button</Button>
          <Select defaultValue="pear">
            <SelectTrigger aria-label="Fruit" style={{ width: 200 }}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="apple">Apple</SelectItem>
              <SelectItem value="pear">Pear</SelectItem>
              <SelectItem value="plum">Plum</SelectItem>
            </SelectContent>
          </Select>
          <DatePicker aria-label="Date" value={date} onValueChange={setDate} />
          <Sheet>
            <SheetTrigger className="lg-button lg-button-glass lg-button-md">Open sheet</SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription>A sheet from the registry.</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </div>
        <Dialog defaultOpen>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>From the registry</DialogTitle>
              <DialogDescription>Added with shadcn add, nothing else installed.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogAction>OK</DialogAction>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </ThemeProvider>
  )
}
`
let port
if (framework === 'vite') {
  writeFileSync(join(app, 'src/Demo.tsx'), demo)
  writeFileSync(
    join(app, 'src/App.tsx'),
    `import Demo from './Demo'\nexport default function App() {\n  return <Demo />\n}\n`,
  )
  port = 4331
} else {
  writeFileSync(join(app, 'components/demo.tsx'), demo)
  writeFileSync(
    join(app, 'app/page.tsx'),
    `import Demo from '@/components/demo'\nexport default function Page() {\n  return <Demo />\n}\n`,
  )
  port = 4332
}

// 4. Build with the template's own strict TypeScript settings.
await run('npm', ['run', 'build'])

// 5. Run it and use it in Chromium.
const preview =
  framework === 'vite'
    ? ['npx', ['vite', 'preview', '--port', String(port), '--strictPort']]
    : ['npx', ['next', 'start', '-p', String(port)]]
const appServer = spawn(preview[0], preview[1], { cwd: app, shell: win, stdio: 'ignore' })
let failure = null
try {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  for (let i = 0; ; i++) {
    try {
      await page.goto(`http://localhost:${port}/`)
      break
    } catch (e) {
      if (i > 80) throw e
      await new Promise((r) => setTimeout(r, 250))
    }
  }
  const dialog = page.getByRole('dialog', { name: 'From the registry' })
  await dialog.waitFor()
  await page.waitForTimeout(800)
  const refract = await page.locator('.liqui-glass--refract').count()
  const css = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement)
    return {
      green: root.getPropertyValue('--lg-green').trim(),
      // shadcn's own theme must be left alone (the optional theme item would redefine its colour aliases).
      accent: root.getPropertyValue('--primary').trim(),
    }
  })
  const shadcnBg = await page
    .getByTestId('shadcn-button')
    .evaluate((el) => getComputedStyle(el).backgroundColor)
  console.log(
    `refracting glass surfaces: ${refract}, --lg-green: ${css.green}, shadcn --primary: ${css.accent}, shadcn Button fill: ${shadcnBg}`,
  )
  if (shot) await page.screenshot({ path: resolve(shot) })
  await dialog.getByRole('button', { name: 'OK' }).click()
  await dialog.waitFor({ state: 'detached' })

  await page.getByRole('combobox', { name: 'Fruit' }).click()
  await page.getByRole('option', { name: 'Plum' }).click()
  const picked = await page.getByRole('combobox', { name: 'Fruit' }).textContent()
  await page
    .getByRole('button', { name: /Date|12|2026/ })
    .first()
    .click()
  await page.getByRole('dialog').waitFor()
  const days = await page.getByRole('gridcell').count()
  if (shot) await page.screenshot({ path: resolve(shot.replace(/\.png$/, '-calendar.png')) })
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'detached' })
  await page.getByRole('button', { name: 'Open sheet' }).click()
  await page.getByRole('dialog', { name: 'Filters' }).waitFor()
  console.log(`select shows "${picked}", calendar cells: ${days}`)
  if (errors.length) failure = `console errors:\n${errors.join('\n')}`
  else if (refract < 1) failure = 'no refracting glass (.liqui-glass--refract) on the page'
  else if (!css.green) failure = 'the stylesheet did not load (no --lg-* tokens)'
  else if (!css.accent) failure = "shadcn's own theme is gone (--primary missing)"
  else if (/rgba\(0, 0, 0, 0\)/.test(shadcnBg)) failure = "shadcn's Button lost its fill"
  else if (!/Plum/.test(picked ?? '')) failure = 'the Select did not take the choice'
  else if (days < 28) failure = 'the DatePicker calendar did not render'
  await browser.close()
} finally {
  appServer.kill()
  server?.close()
}
if (failure) {
  console.error(`\u2716 ${failure}`)
  process.exit(1)
}
console.log(`\u2714 shadcn registry smoke test passed (${framework}${live ? `, ${live}` : ''})`)
