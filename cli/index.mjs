#!/usr/bin/env node
// liquid-glass-elements: copy the components' source into your project (no package install).
//
//   npx liquid-glass-elements@latest init
//   npx liquid-glass-elements@latest add button dialog
//   npx liquid-glass-elements@latest list
//
// The same CLI also runs straight from GitHub: `npx github:kejie1/liquid-glass-ui add button`.
// Plain Node (>= 18), no dependencies and no build step, so it runs from the npm tarball and from
// the git checkout that `npx github:...` makes.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'
import {
  DEFAULT_DIR,
  LEGACY_STYLES_END,
  LEGACY_STYLES_START,
  buildStylesheet,
  npmDeps,
  resolveItems,
  stripStyleImports,
  transformFile,
} from './lib/transform.mjs'

const PKG_ROOT = fileURLToPath(new URL('..', import.meta.url))
const CONFIG = 'liquid-glass.json'
const REPO = 'kejie1/liquid-glass-ui'
const CMD = 'npx liquid-glass-elements@latest'

const HELP = `liquid-glass-elements: copy Liquid Glass components into your project

Usage
  ${CMD} init [options]          copy the core (glass engine, theme) and write the one stylesheet
  ${CMD} add <names...> [options] copy components and what they need (TypeScript only, no CSS)
  ${CMD} list                    list the components

  From GitHub instead of npm (needs git): npx github:${REPO} <command> [options]

Options
  --dir <path>        where the source goes (default ${DEFAULT_DIR}, or components/liquid-glass
                      in an app/ project without src/, i.e. Next.js)
  --alias <alias>     import alias for that folder, e.g. @/components/liquid-glass
                      (default: relative imports)
  --tailwind <v4|v3|none>  your Tailwind setup (default: detected from package.json)
  --css <file>        init: add the style import to this stylesheet, e.g. src/index.css
  --theme             init: also copy styles/theme.css, the optional Tailwind v4 aliases
                      (colour, radius and shadow aliases)
  --overwrite         replace files that already exist (default: skip them)
  --install           run the package manager to install the npm dependencies
  --all               add: every component
  --ref <git ref>     copy from GitHub at a tag/branch/commit instead of this CLI's own copy
  --cwd <path>        the project root (default: current directory)
  -y, --yes           no questions, use the defaults
  -h, --help          this help
`

function parseArgs(argv) {
  const flags = {}
  const rest = []
  const valued = new Set(['dir', 'alias', 'tailwind', 'css', 'ref', 'cwd'])
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '-y') flags.yes = true
    else if (a === '-h') flags.help = true
    else if (a.startsWith('--')) {
      const [key, inline] = a.slice(2).split('=', 2)
      if (valued.has(key)) flags[key] = inline ?? argv[++i]
      else flags[key] = true
    } else rest.push(a)
  }
  return { flags, rest }
}

const log = (...a) => console.log(...a)
const fail = (msg) => {
  console.error(`\u2716 ${msg}`)
  process.exit(1)
}
const toPosix = (p) => p.split(sep).join('/')

/** Where the files come from: this package (default), or GitHub at --ref. */
async function openSource(ref) {
  if (!ref) {
    const manifest = JSON.parse(readFileSync(join(PKG_ROOT, 'cli/manifest.json'), 'utf8'))
    return {
      manifest,
      label: `v${manifest.version} (bundled)`,
      read: async (p) => readFileSync(join(PKG_ROOT, p), 'utf8'),
    }
  }
  const base = `https://raw.githubusercontent.com/${REPO}/${encodeURIComponent(ref)}/`
  const get = async (p) => {
    const res = await fetch(base + p)
    if (!res.ok) fail(`GET ${base + p}: ${res.status}`)
    return res.text()
  }
  return { manifest: JSON.parse(await get('cli/manifest.json')), label: `@${ref}`, read: get }
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    return null
  }
}

function detectTailwind(cwd) {
  const pkg = readJson(join(cwd, 'package.json')) ?? {}
  const range = { ...pkg.dependencies, ...pkg.devDependencies }.tailwindcss
  if (!range) return 'none'
  const major = String(range).match(/\d+/)?.[0]
  return major === '3' ? 'v3' : 'v4'
}

function detectPackageManager(cwd) {
  if (existsSync(join(cwd, 'pnpm-lock.yaml'))) return 'pnpm'
  if (existsSync(join(cwd, 'yarn.lock'))) return 'yarn'
  if (existsSync(join(cwd, 'bun.lock')) || existsSync(join(cwd, 'bun.lockb'))) return 'bun'
  const agent = process.env.npm_config_user_agent ?? ''
  if (agent.startsWith('pnpm')) return 'pnpm'
  if (agent.startsWith('yarn')) return 'yarn'
  return 'npm'
}

const installCommand = (pm, specs) => [
  pm,
  pm === 'npm' ? 'install' : 'add',
  ...specs.map((s) => (/\s/.test(s) ? `"${s}"` : s)),
]

async function ask(question, fallback, flags) {
  if (flags.yes || !process.stdin.isTTY) return fallback
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const answer = (await rl.question(`${question} (${fallback || 'none'}): `)).trim()
  rl.close()
  return answer || fallback
}

/** Copy the files of `items`, rewriting imports. Returns counts. */
async function copyItems(items, source, config, cwd, flags) {
  const known = new Set(
    Object.values(source.manifest.items).flatMap((i) => i.files.map((f) => f.path)),
  )
  const options = {
    alias: config.alias || undefined,
    version: source.manifest.version,
    ref: flags.ref,
  }
  let written = 0
  let skipped = 0
  for (const item of items) {
    for (const file of item.files) {
      const dest = join(cwd, config.dir, file.target)
      const shown = toPosix(relative(cwd, dest))
      if (existsSync(dest) && !flags.overwrite) {
        if (item.kind !== 'core' || items.length === 1) skipped++
        continue
      }
      const code = transformFile(await source.read(file.path), file.path, known, options)
      mkdirSync(dirname(dest), { recursive: true })
      writeFileSync(dest, code)
      written++
      if (flags.verbose) log(`  + ${shown}`)
    }
  }
  return { written, skipped }
}

function reportDeps(items, cwd, flags) {
  const pkg = readJson(join(cwd, 'package.json')) ?? {}
  const have = { ...pkg.dependencies, ...pkg.devDependencies }
  const peers = ['react', 'react-dom'].filter((n) => !have[n])
  const needed = Object.entries(npmDeps(items)).filter(([name]) => !have[name])
  const specs = needed.map(([name, range]) => `${name}@${range}`)
  if (peers.length)
    log(`\u26a0 ${peers.join(', ')} not found in package.json (React 18.2+ or 19 is required).`)
  if (!specs.length) {
    log('\u2714 npm dependencies already installed.')
    return
  }
  const pm = detectPackageManager(cwd)
  const cmd = installCommand(pm, specs)
  if (flags.install) {
    log(`\u2192 ${cmd.join(' ')}`)
    const r = spawnSync(cmd[0], cmd.slice(1), {
      cwd,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    })
    if (r.status !== 0) fail(`${pm} exited with ${r.status}`)
  } else {
    log(`\nInstall the npm dependencies:\n  ${cmd.join(' ')}`)
  }
}

function cssLines(config, cssFile, cwd, withTheme) {
  const from = dirname(join(cwd, cssFile))
  const rel = (p) => {
    const r = toPosix(relative(from, join(cwd, config.dir, p)))
    return r.startsWith('.') ? r : `./${r}`
  }
  const lines = [`@import '${rel('styles/liquid-glass.css')}';`]
  if (withTheme) lines.push(`@import '${rel('styles/theme.css')}';`)
  return lines
}

function addCssImports(config, cssFile, cwd, withTheme) {
  const path = join(cwd, cssFile)
  const lines = cssLines(config, cssFile, cwd, withTheme)
  const current = existsSync(path) ? readFileSync(path, 'utf8') : ''
  const missing = lines.filter((l) => !current.includes(l))
  if (!missing.length) return log(`\u2714 ${cssFile} already imports the styles.`)
  // After the Tailwind import (and any other leading @imports), since @import must come first.
  const all = current.split('\n')
  let at = 0
  all.forEach((line, i) => {
    if (/^\s*@(import|charset)\b/.test(line)) at = i + 1
  })
  all.splice(at, 0, ...missing)
  writeFileSync(path, all.join('\n'))
  log(`\u2714 Added the style import to ${cssFile}.`)
}

const stylesPath = (config, cwd) => join(cwd, config.dir, 'styles/liquid-glass.css')

/** What 0.4 and earlier copied besides the one stylesheet: per-component parts and base files. */
function legacyFiles(config, cwd) {
  const base = join(cwd, config.dir)
  return [
    'styles/parts',
    'styles/tokens.css',
    'styles/vibrancy.css',
    'styles/a11y.css',
    'vendor/liqui/glass.css',
  ]
    .map((p) => join(base, p))
    .filter((p) => existsSync(p))
}

/** A project whose styles/liquid-glass.css is the managed per-component import list of 0.4. */
function hasLegacyEntry(config, cwd) {
  const path = stylesPath(config, cwd)
  return existsSync(path) && readFileSync(path, 'utf8').includes(LEGACY_STYLES_START)
}

/**
 * Write the one stylesheet, styles/liquid-glass.css: the library's CSS in cascade order. An
 * existing file is yours and is kept unless --overwrite; the managed per-component import list
 * of 0.4 is replaced (rules you added after its end marker are carried over).
 */
async function writeStylesheet(source, config, cwd, flags) {
  const { styles } = source.manifest
  if (!styles?.sources) {
    fail(
      `${source.label} predates the single stylesheet. Use the CLI of that release instead, e.g. ` +
        `\`npx liquid-glass-elements@${source.manifest.version} init\`, or drop --ref.`,
    )
  }
  const path = stylesPath(config, cwd)
  const shown = toPosix(relative(cwd, path))
  const current = existsSync(path) ? readFileSync(path, 'utf8') : null
  const legacy = current?.includes(LEGACY_STYLES_START)
  if (current != null && !legacy && !flags.overwrite) {
    log(`  ${shown} exists, kept (use --overwrite to rewrite it)`)
    return
  }
  const sources = []
  for (const p of styles.sources) sources.push({ path: p, code: await source.read(p) })
  let css = buildStylesheet(sources, { version: source.manifest.version, ref: flags.ref })
  if (legacy) {
    const end = current.indexOf(LEGACY_STYLES_END)
    const own = end === -1 ? '' : current.slice(end + LEGACY_STYLES_END.length).trim()
    if (own) css += `\n/* ── your rules from the previous liquid-glass.css ── */\n${own}\n`
  }
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, css)
  log(
    `\u2714 ${shown}: ${legacy ? 'replaced the per-component imports with' : 'written,'} one stylesheet`,
  )
}

/**
 * The engine copied by 0.4 imports its own stylesheet (vendor/liqui/glass.css); that CSS is part
 * of the one stylesheet now, so drop the import from the copy that is already in the project.
 */
function dropEngineStyleImport(config, cwd) {
  const path = join(cwd, config.dir, 'vendor/liqui/LiquiGlass.tsx')
  if (!existsSync(path)) return
  const code = readFileSync(path, 'utf8')
  const next = stripStyleImports(code)
  if (next === code) return
  writeFileSync(path, next)
  log(`\u2714 ${toPosix(relative(cwd, path))}: removed its stylesheet import`)
}

/** Tell about, and offer to delete, the CSS files of the per-component layout (0.4 and earlier). */
async function cleanLegacy(config, cwd, flags) {
  const old = legacyFiles(config, cwd)
  if (!old.length) return
  const shown = old.map((p) => toPosix(relative(cwd, p)))
  log(`\n\u26a0 These are left over from the per-component CSS and no longer imported:`)
  for (const p of shown) log(`  ${p}`)
  const answer = await ask('Delete them? (y/n)', 'n', flags)
  if (/^y/i.test(answer)) {
    for (const p of old) rmSync(p, { recursive: true, force: true })
    log('\u2714 Deleted.')
  } else {
    log('  Kept. Nothing imports them: delete them when you like.')
  }
}

/** Next.js without a src/ folder keeps app/ at the root, so the components go to ./components. */
function defaultDir(cwd) {
  const root =
    !existsSync(join(cwd, 'src')) &&
    (existsSync(join(cwd, 'app')) || existsSync(join(cwd, 'pages')))
  return root ? 'components/liquid-glass' : DEFAULT_DIR
}

/** The global stylesheet of a Vite app (src/index.css) or a Next.js app (app/globals.css …). */
function defaultCss(cwd) {
  return [
    'src/index.css',
    'src/app/globals.css',
    'app/globals.css',
    'src/styles/globals.css',
    'styles/globals.css',
  ].find((f) => existsSync(join(cwd, f)))
}

async function init(flags, cwd) {
  const existing = readJson(join(cwd, CONFIG))
  const detected = detectTailwind(cwd)
  const dir =
    flags.dir ?? (await ask('Components directory', existing?.dir ?? defaultDir(cwd), flags))
  const alias = flags.alias ?? (await ask('Import alias for it', existing?.alias ?? '', flags))
  const tailwind = flags.tailwind ?? existing?.tailwind ?? detected
  if (!['v4', 'v3', 'none'].includes(tailwind)) fail('--tailwind must be v4, v3 or none')
  const config = { dir: toPosix(dir), alias: alias || '', tailwind }
  if (flags.ref) config.ref = flags.ref
  writeFileSync(join(cwd, CONFIG), `${JSON.stringify(config, null, 2)}\n`)
  log(`\u2714 Wrote ${CONFIG}`)

  const source = await openSource(flags.ref)
  const theme = Boolean(flags.theme)
  const { items } = resolveItems(source.manifest, theme ? ['core', 'tailwind-theme'] : ['core'])
  const { written, skipped } = await copyItems(items, source, config, cwd, flags)
  log(
    `\u2714 Core ${source.label}: ${written} files written to ${config.dir}${skipped ? `, ${skipped} kept` : ''}`,
  )
  const legacy = hasLegacyEntry(config, cwd) || existsSync(join(cwd, config.dir, 'styles/parts'))
  await writeStylesheet(source, config, cwd, flags)
  if (legacy) dropEngineStyleImport(config, cwd)
  await cleanLegacy(config, cwd, flags)
  reportDeps(items, cwd, flags)

  const css = defaultCss(cwd)
  const cssFile =
    flags.css ??
    (css && !flags.yes && process.stdin.isTTY
      ? await ask('Add the style imports to', css, flags)
      : null)
  const withTheme = theme || existsSync(join(cwd, config.dir, 'styles/theme.css'))
  if (cssFile) addCssImports(config, cssFile, cwd, withTheme)
  else {
    log(`\nImport the styles once, in your main stylesheet (after Tailwind):`)
    for (const l of cssLines(config, css ?? 'src/index.css', cwd, withTheme)) log(`  ${l}`)
  }
  if (config.tailwind === 'v4' && !withTheme) {
    log(
      `\nOptional, Tailwind v4: \`${CMD} init --theme\` also copies styles/theme.css, which adds\ncolour, radius and shadow aliases. The components do not need it.`,
    )
  }
  // theme.css (and shadcn/ui) switch Tailwind's dark: variant to the .dark class ThemeProvider sets;
  // without either, the app's own dark: classes keep following the system setting instead.
  const sheet = cssFile ?? css
  const sheetText =
    sheet && existsSync(join(cwd, sheet)) ? readFileSync(join(cwd, sheet), 'utf8') : ''
  if (config.tailwind === 'v4' && !withTheme && !/@custom-variant\s+dark\b/.test(sheetText)) {
    log(
      `\nYour own \`dark:\` classes follow the system setting, not <ThemeProvider theme="dark">. To make\nthem follow it, add this line to ${sheet ?? 'your stylesheet'}:\n  @custom-variant dark (&:where(.dark, .dark *));`,
    )
  }
  if (config.tailwind === 'v3') {
    log(
      `\nTailwind v3: add the preset to tailwind.config:\n  presets: [require('./${config.dir}/tailwind-preset')]`,
    )
  }
  if (alias) {
    log(
      `\nMake sure "${alias}" resolves to ${config.dir} (tsconfig "paths" and your bundler alias).`,
    )
  }
  log(`\nNext: ${CMD} add button dialog`)
}

async function add(names, flags, cwd) {
  const config = readJson(join(cwd, CONFIG))
  if (!config) fail(`No ${CONFIG} here. Run \`${CMD} init\` first.`)
  if (flags.dir) config.dir = flags.dir
  if (flags.alias !== undefined) config.alias = flags.alias === true ? '' : flags.alias
  if (hasLegacyEntry(config, cwd)) {
    fail(
      `${toPosix(relative(cwd, stylesPath(config, cwd)))} is the per-component import list of an older version.\n` +
        `  Components now share one stylesheet: run \`${CMD} init\` once to replace it, then \`add\` again.`,
    )
  }
  const source = await openSource(flags.ref ?? config.ref)
  const wanted = flags.all
    ? Object.values(source.manifest.items)
        .filter((i) => i.kind === 'component')
        .map((i) => i.name)
    : names
  if (!wanted.length) fail('Name at least one component, e.g. `add button`. See `list`.')
  const { items, missing } = resolveItems(source.manifest, wanted)
  if (missing.length) fail(`Unknown component: ${missing.join(', ')}. See \`list\`.`)
  if (items.some((i) => i.kind === 'theme'))
    fail(`styles/theme.css is the optional Tailwind aliases: run \`${CMD} init --theme\`.`)
  const extra = items.filter((i) => i.kind === 'component').map((i) => i.name)
  const { written, skipped } = await copyItems(items, source, config, cwd, flags)
  log(
    `\u2714 ${extra.join(', ')}: ${written} files written to ${config.dir} (no CSS: see styles/liquid-glass.css)`,
  )
  if (skipped) log(`  ${skipped} existing files kept (use --overwrite to replace them)`)
  if (!existsSync(stylesPath(config, cwd)))
    log(`\u26a0 ${config.dir}/styles/liquid-glass.css is missing: run \`${CMD} init\` to write it.`)
  reportDeps(items, cwd, flags)
}

async function list(flags) {
  const source = await openSource(flags.ref)
  const items = Object.values(source.manifest.items).filter((i) => i.kind === 'component')
  log(`liquid-glass-elements ${source.label}: ${items.length} components\n`)
  for (const i of items) {
    const deps = i.deps.filter((d) => d !== 'core' && !/^(lib|css)\//.test(d))
    log(`  ${i.name.padEnd(18)}${deps.length ? `needs ${deps.join(', ')}` : ''}`)
  }
}

const { flags, rest } = parseArgs(process.argv.slice(2))
const [command, ...names] = rest
const cwd = resolve(flags.cwd ?? process.cwd())
if (flags.help || !command) {
  log(HELP)
  process.exit(command || flags.help ? 0 : 1)
}
if (command === 'init') await init(flags, cwd)
else if (command === 'add') await add(names, flags, cwd)
else if (command === 'list') await list(flags)
else fail(`Unknown command "${command}".\n\n${HELP}`)
