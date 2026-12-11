// End-to-end test of the copy-paste distribution: scaffold a fresh Vite + React + TS app with
// Tailwind v4, run the CLI's `init` and `add`, build the app (tsc -b && vite build), serve it and
// check in Chromium that the components render and the glass refracts. The app never installs
// the liquid-glass-elements package.
//
//   node scripts/copy-smoke.mjs [workdir] [--screenshot out.png] [--alias]
//
// Keep the workdir outside this repository: otherwise Node would resolve packages the app
// forgot to install from the repository's node_modules and hide the mistake.
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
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
const useAlias = args.includes('--alias')
const work = resolve(
  args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--screenshot') ??
    join(tmpdir(), 'liquid-glass-copy-smoke'),
)
const app = join(work, 'app')
const shot = flag('--screenshot')
const win = process.platform === 'win32'

function run(cmd, cmdArgs, cwd = app) {
  console.log(`\n$ ${cmd} ${cmdArgs.join(' ')}`)
  execFileSync(cmd, cmdArgs, { cwd, stdio: 'inherit', shell: win })
}

rmSync(work, { recursive: true, force: true })
mkdirSync(work, { recursive: true })
run('npm', ['create', 'vite@9', 'app', '--', '--template', 'react-ts', '--no-interactive'], work)
run('npm', ['install', '--no-audit', '--no-fund'])
run('npm', ['install', '--no-audit', '--no-fund', '-D', 'tailwindcss@4', '@tailwindcss/vite@4'])

writeFileSync(
  join(app, 'vite.config.ts'),
  `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
${useAlias ? "import { fileURLToPath } from 'node:url'\n" : ''}
export default defineConfig({
  plugins: [react(), tailwindcss()],
${useAlias ? "  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },\n" : ''}})
`,
)
if (useAlias) {
  // tsconfig paths for the alias (tsconfig.app.json is JSON with comments in the template).
  const path = join(app, 'tsconfig.app.json')

  const text = readFileSync(path, 'utf8').replace(
    '"compilerOptions": {',
    '"compilerOptions": {\n    "paths": { "@/*": ["./src/*"] },',
  )
  writeFileSync(path, text)
}
writeFileSync(join(app, 'src/index.css'), `@import 'tailwindcss';\n`)

// The CLI exactly as `npx liquid-glass-elements` (or `npx github:kejie1/liquid-glass-ui`) runs it (bin → cli/index.mjs).
const cli = join(repo, 'cli/index.mjs')
run('node', [
  cli,
  'init',
  '--yes',
  '--css',
  'src/index.css',
  ...(useAlias ? ['--alias', '@/components/liquid-glass'] : []),
])
// One stylesheet: `init` writes styles/liquid-glass.css, `add` copies TypeScript only. So the
// copied folder has exactly one CSS file, whatever is added, and no component folder has CSS.
const lgDir = join(app, 'src/components/liquid-glass')
const cssFiles = () =>
  readdirSync(lgDir, { recursive: true })
    .map((f) => String(f).replaceAll('\\', '/'))
    .filter((f) => f.endsWith('.css'))
const expectOneCss = (when) => {
  const css = cssFiles()
  if (css.join() !== 'styles/liquid-glass.css')
    throw new Error(`${when}: expected exactly styles/liquid-glass.css, found ${css.join(', ')}`)
  console.log(`${when}: ${css.length} CSS file (${css[0]})`)
}
expectOneCss('after init')
if (
  /^import\s+['"][^'"]*\.css['"]/m.test(
    readFileSync(join(lgDir, 'vendor/liqui/LiquiGlass.tsx'), 'utf8'),
  )
)
  throw new Error('the copied engine imports a stylesheet of its own')
run('node', [cli, 'add', 'button'])
expectOneCss('after add button')
run('node', [cli, 'add', 'button', 'dialog', 'select', 'date-picker', '--install'])
expectOneCss('after add dialog, select, date-picker')
const sheet = readFileSync(join(lgDir, 'styles/liquid-glass.css'), 'utf8')
const sheetBefore = sheet
run('node', [cli, 'add', 'button'])
if (readFileSync(join(lgDir, 'styles/liquid-glass.css'), 'utf8') !== sheetBefore)
  throw new Error('add changed the stylesheet')
for (const marker of [
  '--lg-blue:',
  '.lg-button',
  '.lg-calendar',
  '.lg-table-caption',
  'liqui-glass',
])
  if (!sheet.includes(marker)) throw new Error(`liquid-glass.css misses ${marker}`)
if (/@theme|@tailwind|@apply|@import|@source/.test(sheet.replace(/\/\*[\s\S]*?\*\//g, '')))
  throw new Error('liquid-glass.css has Tailwind directives')

const dir = useAlias ? '@/components/liquid-glass' : './components/liquid-glass'
writeFileSync(
  join(app, 'src/App.tsx'),
  `import { useState } from 'react'
import { ThemeProvider } from '${dir}/theme'
import { Button } from '${dir}/Button'
import {
  Dialog,
  DialogAction,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '${dir}/Dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '${dir}/Select'
import { DatePicker } from '${dir}/DatePicker'

export default function App() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 10))
  return (
    <ThemeProvider accent="blue">
      <main className="stage">
        <h1 className="title">Copied, not installed</h1>
        <div className="row">
          <Button variant="prominent">Continue</Button>
          <Button>Not Now</Button>
          <Button variant="tinted">Tinted</Button>
          <Button variant="destructive">Delete</Button>
        </div>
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
        </div>
        <div className="row">
        <Dialog defaultOpen>
          <DialogTrigger asChild>
            <Button>Open dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Copied source</DialogTitle>
              <DialogDescription>These components live in src/components/liquid-glass.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogAction>OK</DialogAction>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </main>
    </ThemeProvider>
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
.title {
  margin: 0;
  color: var(--lg-label);
  font: 600 1.875rem/1.2 var(--lg-font);
}
.row {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}
`,
)
for (const f of ['src/App.css', 'src/assets'])
  rmSync(join(app, f), { recursive: true, force: true })

if (existsSync(join(app, 'node_modules/liquid-glass-elements')))
  throw new Error('liquid-glass-elements got installed')
run('npm', ['run', 'build'])
{
  const assets = join(app, 'dist/assets')
  const built = readdirSync(assets)
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(join(assets, f), 'utf8'))
    .join('')
  // Everything ships in the one stylesheet, so a component added later needs no new CSS file.
  for (const cls of ['.lg-calendar', '.lg-table-caption', '.lg-multiselect', '.liqui-glass'])
    if (!built.includes(cls)) throw new Error(`the app's CSS misses ${cls}`)
  console.log(`app CSS: ${(built.length / 1024).toFixed(1)} kB (minified)`)
}

// Serve the production build and look at it.
const port = 4319
const server = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], {
  cwd: app,
  shell: win,
  stdio: 'ignore',
})
let failure = null
try {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1100, height: 720 } })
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
  await page.getByRole('dialog', { name: 'Copied source' }).waitFor()
  await page.waitForTimeout(800)
  const refract = await page.locator('.liqui-glass--refract').count()
  const buttons = await page.getByRole('button', { name: 'Continue', includeHidden: true }).count()
  const bg = await page
    .getByRole('button', { name: 'Continue', includeHidden: true })
    .evaluate((el) => el.ownerDocument.defaultView.getComputedStyle(el).backgroundColor)
  console.log(
    `\nrefracting glass surfaces: ${refract}, Continue buttons: ${buttons}, prominent fill: ${bg}`,
  )
  if (shot) await page.screenshot({ path: resolve(shot) })
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'detached' })
  await page.waitForTimeout(1500)
  if (shot) await page.screenshot({ path: resolve(String(shot).replace(/\.png$/, '-page.png')) })
  if (errors.length) failure = `console errors:\n${errors.join('\n')}`
  else if (refract < 1) failure = 'no refracting glass (.liqui-glass--refract) on the page'
  else if (buttons !== 1) failure = 'the Button did not render'
  else if (/rgba\(0, 0, 0, 0\)/.test(bg))
    failure = 'the component CSS is missing (transparent button)'
  await browser.close()
} finally {
  server.kill()
}
if (failure) {
  console.error(`\u2716 ${failure}`)
  process.exit(1)
}
console.log('\u2714 copy-paste smoke test passed')
