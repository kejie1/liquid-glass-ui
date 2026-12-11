/* global document, getComputedStyle */
// End-to-end test of the single-file versions: scaffold a fresh Vite + React + TS app with
// Tailwind v4, drop Dialog, DatePicker, Select and Sheet in as single files (no package, no
// CLI), build it (tsc -b && vite build with the template's strict options), serve it and use the
// components in Chromium.
//
//   node scripts/single-smoke.mjs [workdir] [--screenshot out.png]
//
// Keep the workdir outside this repository so a forgotten dependency is not found in its
// node_modules.
import { execFileSync, spawn } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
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
const work = resolve(
  args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--screenshot') ??
    join(tmpdir(), 'liquid-glass-single-smoke'),
)
const app = join(work, 'app')
const shot = flag('--screenshot')
const win = process.platform === 'win32'
const NAMES = ['Dialog', 'DatePicker', 'Select', 'Sheet']

function run(cmd, cmdArgs, cwd = app) {
  console.log(`\n$ ${cmd} ${cmdArgs.join(' ')}`)
  execFileSync(cmd, cmdArgs, { cwd, stdio: 'inherit', shell: win })
}

rmSync(work, { recursive: true, force: true })
mkdirSync(work, { recursive: true })
run('node', [join(repo, 'scripts/single-file.mjs'), ...NAMES, '--out', join(work, 'single')], repo)
const index = JSON.parse(readFileSync(join(work, 'single/index.json'), 'utf8'))
const npm = Object.assign({}, ...NAMES.map((n) => index.files[n].npm))

run('npm', ['create', 'vite@9', 'app', '--', '--template', 'react-ts', '--no-interactive'], work)
run('npm', ['install', '--no-audit', '--no-fund'])
run('npm', ['install', '--no-audit', '--no-fund', '-D', 'tailwindcss@4', '@tailwindcss/vite@4'])
// What the docs say to install: the packages named in each file's header.
run('npm', [
  'install',
  '--no-audit',
  '--no-fund',
  ...Object.entries(npm).map(([n, v]) => `${n}@${v}`),
])

writeFileSync(
  join(app, 'vite.config.ts'),
  `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({ plugins: [react(), tailwindcss()] })
`,
)
writeFileSync(join(app, 'src/index.css'), `@import 'tailwindcss';\n`)

// Each pair, exactly as the docs page offers them: <Name>.tsx next to <Name>.css.
const dest = join(app, 'src/lg')
mkdirSync(dest, { recursive: true })
for (const n of NAMES) {
  cpSync(join(work, 'single', `${n}.tsx`), join(dest, `${n}.tsx`))
  cpSync(join(work, 'single', `${n}.css`), join(dest, `${n}.css`))
}

writeFileSync(
  join(app, 'src/App.tsx'),
  `import { useState } from 'react'
import {
  Dialog,
  DialogAction,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './lg/Dialog'
import { DatePicker } from './lg/DatePicker'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './lg/Select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './lg/Sheet'

export default function App() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 10))
  return (
    <main className="stage">
      <h1 className="text-3xl font-semibold">Single files, no package</h1>
      <div className="row">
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
              <SheetDescription>A sheet from a single file.</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      </div>
      <Dialog defaultOpen>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Single file</DialogTitle>
            <DialogDescription>Dialog.tsx and Dialog.css, nothing else.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogAction>OK</DialogAction>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
`,
)
writeFileSync(
  join(app, 'src/main.tsx'),
  `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './app.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
`,
)
writeFileSync(
  join(app, 'src/app.css'),
  `.stage {
  min-height: 100vh;
  padding: 48px;
  display: grid;
  align-content: start;
  gap: 24px;
  background:
    radial-gradient(at 18% 18%, #ff7ad9 0, transparent 42%),
    radial-gradient(at 82% 8%, #7af0ff 0, transparent 40%),
    radial-gradient(at 72% 78%, #ffe66d 0, transparent 42%),
    radial-gradient(at 12% 82%, #7c5cff 0, transparent 40%),
    linear-gradient(160deg, #1f5a8f, #0b2236);
}
.row { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
`,
)
for (const f of ['src/App.css', 'src/assets'])
  rmSync(join(app, f), { recursive: true, force: true })

run('npm', ['run', 'build'])
{
  const assets = join(app, 'dist/assets')
  const built = readdirSync(assets)
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(join(assets, f), 'utf8'))
    .join('')
  if (!built.includes('.lg-calendar')) throw new Error("the app's CSS misses DatePicker's styles")
  for (const cls of ['.lg-table-caption', '.lg-multiselect', '.lg-navmenu-viewport'])
    if (built.includes(cls)) throw new Error(`the app's CSS contains ${cls}, which was not used`)
  console.log(`app CSS: ${(built.length / 1024).toFixed(1)} kB (minified)`)
}

const port = 4329
const server = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], {
  cwd: app,
  shell: win,
  stdio: 'ignore',
})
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
      if (i > 40) throw e
      await new Promise((r) => setTimeout(r, 250))
    }
  }
  const dialog = page.getByRole('dialog', { name: 'Single file' })
  await dialog.waitFor()
  await page.waitForTimeout(800)
  const refract = await page.locator('.liqui-glass--refract').count()
  const token = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--lg-green').trim(),
  )
  console.log(`refracting glass surfaces: ${refract}, --lg-green: ${token}`)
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
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'detached' })
  await page.getByRole('button', { name: 'Open sheet' }).click()
  await page.getByRole('dialog', { name: 'Filters' }).waitFor()
  console.log(`select shows "${picked}", calendar cells: ${days}`)
  if (errors.length) failure = `console errors:\n${errors.join('\n')}`
  else if (refract < 1) failure = 'no refracting glass (.liqui-glass--refract) on the page'
  else if (!token) failure = 'the component CSS is missing (no --lg-* tokens)'
  else if (!/Plum/.test(picked ?? '')) failure = 'the Select did not take the choice'
  else if (days < 28) failure = 'the DatePicker calendar did not render'
  await browser.close()
} finally {
  server.kill()
}
if (failure) {
  console.error(`\u2716 ${failure}`)
  process.exit(1)
}
console.log('\u2714 single-file smoke test passed')
