// Builds cli/manifest.json: every copyable component, its files, the other components, library
// helpers and core it needs, and its npm dependencies (ranges from package.json), plus where the
// one stylesheet of a copied install comes from (`styles`).
//
// Copied installs have exactly one CSS file, styles/liquid-glass.css, which `init` builds from
// src/styles (see buildStylesheet in cli/lib/transform.mjs). No component brings CSS of its own;
// the optional Tailwind v4 aliases (src/styles/theme.css) are the `tailwind-theme` item.
//
//   node scripts/build-manifest.mjs           write the manifest
//   node scripts/build-manifest.mjs --check   fail if the committed manifest is stale
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { resolveRepoPath, specifiers, targetOf } from '../cli/lib/transform.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const out = join(root, 'cli/manifest.json')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

const isSource = (p) =>
  /\.tsx?$/.test(p) && !/\.(test|stories)\.tsx?$/.test(p) && !p.endsWith('.d.ts')

function walk(dir) {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const p = `${dir}/${name}`
    return statSync(join(root, p)).isDirectory() ? walk(p) : isSource(p) ? [p] : []
  })
}

// The stylesheet of a copied install: the files src/styles/liquid-glass.css imports, in order.
// (theme.css, the Tailwind v4 aliases, is not part of it: it is its own optional item.)
const STYLES_ENTRY = 'src/styles/liquid-glass.css'
const THEME = 'src/styles/theme.css'
// The glass engine's own stylesheet (imported by LiquiGlass.tsx in the package build) comes last,
// as in the package's styles.css.
const ENGINE_CSS = 'src/vendor/liqui/glass.css'
const styleSources = [
  ...[...readFileSync(join(root, STYLES_ENTRY), 'utf8').matchAll(/@import\s+'\.\/([^']+)'/g)].map(
    (m) => `src/styles/${m[1]}`,
  ),
  ENGINE_CSS,
]

const files = [
  ...walk('src/components'),
  ...walk('src/lib'),
  ...walk('src/theme'),
  ...walk('src/vendor'),
  'src/preset.ts',
  THEME,
].sort()
const known = new Set(files)
const read = (p) => readFileSync(join(root, p), 'utf8')

/** Direct imports of one file: repository files and bare npm package names. */
function importsOf(p) {
  const local = []
  const npm = []
  if (p.endsWith('.css')) return { local, npm }
  for (const spec of specifiers(read(p))) {
    if (spec.endsWith('.css')) continue // the one stylesheet has it (see `styles`)
    if (spec.startsWith('.')) {
      const r = resolveRepoPath(p, spec, known)
      if (!r) throw new Error(`${p}: cannot resolve ${spec}`)
      local.push(r)
    } else {
      npm.push(spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0])
    }
  }
  return { local, npm }
}

// The core every component needs, copied once by `init`: the glass engine, cn, the
// ThemeProvider and accent tokens, GlassSurface and the Tailwind v3 preset. No CSS: `init`
// writes the one stylesheet (`styles` below).
const CORE_SEEDS = [
  'src/lib/cn.ts',
  'src/lib/cx.ts',
  'src/theme/index.ts',
  'src/components/GlassSurface/index.ts',
  'src/preset.ts',
  ...files.filter((p) => p.startsWith('src/vendor/liqui/')),
]

// Group files into items: core, one per component folder, one per remaining helper file.
const itemOf = new Map()
const coreFiles = new Set()
const queue = [...CORE_SEEDS]
while (queue.length) {
  const p = queue.pop()
  if (coreFiles.has(p)) continue
  coreFiles.add(p)
  queue.push(...importsOf(p).local)
}
for (const p of coreFiles) itemOf.set(p, 'core')
for (const p of files) {
  if (itemOf.has(p)) continue
  if (p === THEME) {
    itemOf.set(p, 'tailwind-theme')
    continue
  }
  const m = p.match(/^src\/components\/([^/]+)\//)
  itemOf.set(p, m ? m[1] : `lib/${p.replace(/^src\/lib\//, '').replace(/\.tsx?$/, '')}`)
}

const peer = new Set(Object.keys(pkg.peerDependencies ?? {}))
const versions = { ...pkg.dependencies }
const items = {}
for (const [p, name] of [...itemOf].sort(([a], [b]) => a.localeCompare(b))) {
  const item = (items[name] ??= {
    name,
    kind:
      name === 'core'
        ? 'core'
        : name === 'tailwind-theme'
          ? 'theme'
          : name.startsWith('lib/')
            ? 'lib'
            : 'component',
    ...(name === 'core' ? { provides: ['GlassSurface', 'ThemeProvider', 'cn'] } : {}),
    files: [],
    deps: new Set(),
    npm: {},
  })
  item.files.push({ path: p, target: targetOf(p) })
  const { local, npm } = importsOf(p)
  for (const dep of local) if (itemOf.get(dep) !== name) item.deps.add(itemOf.get(dep))
  for (const n of npm) {
    if (peer.has(n)) continue
    if (!versions[n]) throw new Error(`${p}: ${n} is not a dependency in package.json`)
    item.npm[n] = versions[n]
  }
}
// The one stylesheet `init` writes (it is not a file of the repository).
const styles = { entry: 'styles/liquid-glass.css', sources: styleSources }

// A component's main file first (Button/Button.tsx), its index last.
const fileRank = (item, f) => {
  const base = f.target
    .split('/')
    .pop()
    .replace(/\.\w+$/, '')
  return base === item.name ? 0 : base === 'index' ? 2 : 1
}
for (const item of Object.values(items)) {
  if (item.kind === 'component') {
    item.files.sort(
      (a, b) => fileRank(item, a) - fileRank(item, b) || a.target.localeCompare(b.target),
    )
  }
  if (item.kind !== 'core') item.deps.add('core')
  item.deps = [...item.deps].sort((a, b) =>
    a === 'core' ? -1 : b === 'core' ? 1 : a.localeCompare(b),
  )
  item.npm = Object.fromEntries(Object.entries(item.npm).sort(([a], [b]) => a.localeCompare(b)))
}
// Core first, then components, then helpers.
const rank = { core: 0, component: 1, lib: 2, theme: 3 }
const sorted = Object.fromEntries(
  Object.values(items)
    .sort((a, b) => rank[a.kind] - rank[b.kind] || a.name.localeCompare(b.name))
    .map((i) => [i.name, i]),
)

const manifest = {
  name: pkg.name,
  version: pkg.version,
  repository: 'kejie1/liquid-glass-ui',
  peerDependencies: pkg.peerDependencies,
  styles,
  items: sorted,
}
const json = `${JSON.stringify(manifest, null, 2)}\n`

if (process.argv.includes('--check')) {
  let current = ''
  try {
    current = readFileSync(out, 'utf8')
  } catch {
    // missing counts as stale
  }
  if (current !== json) {
    console.error('cli/manifest.json is out of date: run `npm run manifest` and commit it.')
    process.exit(1)
  }
  console.log('cli/manifest.json is up to date.')
} else {
  writeFileSync(out, json)
  const count = (k) => Object.values(sorted).filter((i) => i.kind === k).length
  console.log(
    `Wrote ${relative(root, out)}: ${count('component')} components, ${count('lib')} helpers, ` +
      `${sorted.core.files.length} core files, one stylesheet from ${styleSources.length} files.`,
  )
}
