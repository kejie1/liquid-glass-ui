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
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'
import {
  DEFAULT_DIR,
  STYLES_START,
  npmDeps,
  resolveItems,
  stylesEntry,
  transformFile,
} from './lib/transform.mjs'

const PKG_ROOT = fileURLToPath(new URL('..', import.meta.url))
const CONFIG = 'liquid-glass.json'
const REPO = 'kejie1/liquid-glass-ui'
const CMD = 'npx liquid-glass-elements@latest'

const HELP = `liquid-glass-elements: copy Liquid Glass components into your project

Usage
  ${CMD} init [options]          copy the core (glass engine, theme, CSS)
  ${CMD} add <names...> [options] copy components and what they need
  ${CMD} list                    list the components

  From GitHub instead of npm (needs git): npx github:${REPO} <command> [options]

Options
  --dir <path>        where the source goes (default ${DEFAULT_DIR}, or components/liquid-glass
                      in an app/ project without src/, i.e. Next.js)
  --alias <alias>     import alias for that folder, e.g. @/components/liquid-glass
                      (default: relative imports)
  --tailwind <v4|v3|none>  your Tailwind setup (default: detected from package.json)
  --css <file>        init: add the CSS imports to this stylesheet, e.g. src/index.css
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

function cssLines(config, cssFile, cwd) {
  const from = dirname(join(cwd, cssFile))
  const rel = (p) => {
    const r = toPosix(relative(from, join(cwd, config.dir, p)))
    return r.startsWith('.') ? r : `./${r}`
  }
  const lines = [`@import '${rel('styles/liquid-glass.css')}';`]
  if (config.tailwind === 'v4') lines.push(`@import '${rel('styles/theme.css')}';`)
  return lines
}

function addCssImports(config, cssFile, cwd) {
  const path = join(cwd, cssFile)
  const lines = cssLines(config, cssFile, cwd)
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
  log(`\u2714 Added the style imports to ${cssFile}.`)
}

/**
 * Rewrite the import block of styles/liquid-glass.css for the parts now in the project, so the
 * one import the app has keeps covering every installed component, in cascade order.
 */
function writeStylesEntry(source, config, cwd) {
  const { styles } = source.manifest
  if (!styles) return // a manifest from before per-component CSS copies the entry as a file
  const path = join(cwd, config.dir, styles.entry)
  const shown = toPosix(relative(cwd, path))
  const current = existsSync(path) ? readFileSync(path, 'utf8') : null
  if (current != null && !current.includes(STYLES_START)) {
    // The entry 0.2 copied imports every stylesheet and nothing else: replace it. Anything else
    // is the user's own file; leave it alone and say what it should import.
    const own = current
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n')
      .filter((l) => l.trim() && !/^\s*@import\s/.test(l))
    if (own.length) {
      log(`\u26a0 ${shown} has rules of its own, so it was left as is. It should import:`)
      log(stylesEntry(source.manifest, (t) => existsSync(join(cwd, config.dir, t)), null))
      return
    }
  }
  const next = stylesEntry(source.manifest, (t) => existsSync(join(cwd, config.dir, t)), current)
  if (next === current) return
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, next)
  log(`\u2714 ${shown}: ${current == null ? 'written' : 'imports updated'}`)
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
  const { items } = resolveItems(source.manifest, ['core'])
  const { written, skipped } = await copyItems(items, source, config, cwd, flags)
  log(
    `\u2714 Core ${source.label}: ${written} files written to ${config.dir}${skipped ? `, ${skipped} kept` : ''}`,
  )
  writeStylesEntry(source, config, cwd)
  reportDeps(items, cwd, flags)

  const css = defaultCss(cwd)
  const cssFile =
    flags.css ??
    (css && !flags.yes && process.stdin.isTTY
      ? await ask('Add the style imports to', css, flags)
      : null)
  if (cssFile) addCssImports(config, cssFile, cwd)
  else {
    log(`\nImport the styles once, in your main stylesheet (after Tailwind):`)
    for (const l of cssLines(config, css ?? 'src/index.css', cwd)) log(`  ${l}`)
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
  const source = await openSource(flags.ref ?? config.ref)
  const wanted = flags.all
    ? Object.values(source.manifest.items)
        .filter((i) => i.kind === 'component')
        .map((i) => i.name)
    : names
  if (!wanted.length) fail('Name at least one component, e.g. `add button`. See `list`.')
  const { items, missing } = resolveItems(source.manifest, wanted)
  if (missing.length) fail(`Unknown component: ${missing.join(', ')}. See \`list\`.`)
  const extra = items.filter((i) => i.kind === 'component').map((i) => i.name)
  const { written, skipped } = await copyItems(items, source, config, cwd, flags)
  log(`\u2714 ${extra.join(', ')}: ${written} files written to ${config.dir}`)
  if (skipped) log(`  ${skipped} existing files kept (use --overwrite to replace them)`)
  writeStylesEntry(source, config, cwd)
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
