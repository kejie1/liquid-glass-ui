// The copy-paste CLI's CSS contract: one stylesheet, written by `init`, never by `add`; the old
// per-component layout is migrated by `init` and refused by `add`.
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

const cli = join(process.cwd(), 'cli/index.mjs')
const dirs: string[] = []

function project() {
  const dir = mkdtempSync(join(tmpdir(), 'lg-cli-'))
  dirs.push(dir)
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({
      dependencies: { react: '19.0.0', 'react-dom': '19.0.0', tailwindcss: '4.0.0' },
    }),
  )
  mkdirSync(join(dir, 'src'))
  writeFileSync(join(dir, 'src/index.css'), "@import 'tailwindcss';\n")
  return dir
}

const run = (cwd: string, ...args: string[]) =>
  spawnSync('node', [cli, ...args, '--cwd', cwd, '-y'], { encoding: 'utf8' })

function files(dir: string, rel = ''): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name), `${rel}${e.name}/`) : [`${rel}${e.name}`],
  )
}
const LG = 'src/components/liquid-glass'
const cssFiles = (cwd: string) => files(join(cwd, LG)).filter((f) => f.endsWith('.css'))

afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true })
})

describe('copied CSS', () => {
  it('init writes one stylesheet, add writes none', () => {
    const cwd = project()
    expect(run(cwd, 'init', '--css', 'src/index.css').status).toBe(0)
    expect(cssFiles(cwd)).toEqual(['styles/liquid-glass.css'])
    const css = readFileSync(join(cwd, LG, 'styles/liquid-glass.css'), 'utf8')
    // Everything, in cascade order: tokens first, the engine's own CSS last.
    const at = (s: string) => css.indexOf(s)
    expect(at('--lg-blue:')).toBeGreaterThan(-1)
    expect(at('.lg-button')).toBeGreaterThan(-1)
    expect(at('.lg-calendar')).toBeGreaterThan(-1)
    expect(at('liqui glass — surface anatomy')).toBeGreaterThan(at('.lg-calendar'))
    expect(css).not.toMatch(/@theme|@tailwind|@apply|@import/)
    expect(readFileSync(join(cwd, 'src/index.css'), 'utf8')).toContain(
      "@import './components/liquid-glass/styles/liquid-glass.css';",
    )
    // The engine does not import CSS of its own.
    expect(readFileSync(join(cwd, LG, 'vendor/liqui/LiquiGlass.tsx'), 'utf8')).not.toMatch(
      /import '\.\/glass\.css'/,
    )
    const before = files(join(cwd, LG))
    expect(run(cwd, 'add', 'dialog', 'date-picker', 'table').status).toBe(0)
    const added = files(join(cwd, LG)).filter((f) => !before.includes(f))
    expect(added.length).toBeGreaterThan(0)
    expect(added.every((f) => /\.tsx?$/.test(f))).toBe(true)
    expect(cssFiles(cwd)).toEqual(['styles/liquid-glass.css'])
  })

  it('--theme adds the optional Tailwind aliases as the second file', () => {
    const cwd = project()
    expect(run(cwd, 'init', '--theme', '--css', 'src/index.css').status).toBe(0)
    expect(cssFiles(cwd).sort()).toEqual(['styles/liquid-glass.css', 'styles/theme.css'])
    expect(readFileSync(join(cwd, 'src/index.css'), 'utf8')).toContain('styles/theme.css')
    const bad = run(cwd, 'add', 'tailwind-theme')
    expect(bad.status).toBe(1)
  })

  it('init replaces the per-component layout, add refuses it', () => {
    const cwd = project()
    const lg = join(cwd, LG)
    mkdirSync(join(lg, 'styles/parts'), { recursive: true })
    mkdirSync(join(lg, 'vendor/liqui'), { recursive: true })
    writeFileSync(join(lg, 'styles/parts/Button.css'), '.lg-button{}\n')
    writeFileSync(join(lg, 'styles/tokens.css'), ':root{}\n')
    writeFileSync(join(lg, 'vendor/liqui/glass.css'), '.liqui-glass{}\n')
    writeFileSync(
      join(lg, 'vendor/liqui/LiquiGlass.tsx'),
      "import './glass.css'\nexport const x = 1\n",
    )
    writeFileSync(
      join(lg, 'styles/liquid-glass.css'),
      "/* liquid-glass-elements:start (written by `init` / `add`) */\n@import './tokens.css';\n@import './parts/Button.css';\n/* liquid-glass-elements:end */\n\n.mine { color: red; }\n",
    )
    writeFileSync(
      join(cwd, 'liquid-glass.json'),
      JSON.stringify({ dir: LG, alias: '', tailwind: 'v4' }),
    )
    const refused = run(cwd, 'add', 'dialog')
    expect(refused.status).toBe(1)
    expect(refused.stderr).toMatch(/run `npx liquid-glass-elements@latest init`/)
    const init = run(cwd, 'init')
    expect(init.status).toBe(0)
    expect(init.stdout).toMatch(/left over from the per-component CSS/)
    const css = readFileSync(join(lg, 'styles/liquid-glass.css'), 'utf8')
    expect(css).not.toContain('liquid-glass-elements:start')
    expect(css).toContain('.lg-calendar')
    expect(css).toMatch(/\.mine \{ color: red; \}/)
    // Nothing is deleted without asking, but the engine no longer imports the old file.
    expect(files(lg)).toContain('styles/parts/Button.css')
    expect(readFileSync(join(lg, 'vendor/liqui/LiquiGlass.tsx'), 'utf8')).toBe(
      'export const x = 1\n',
    )
    expect(run(cwd, 'add', 'dialog').status).toBe(0)
  })
})
