// Builds cli/manifest.json: every copyable component, its files, the other components, library
// helpers and core it needs, and its npm dependencies (ranges from package.json).
//
//   node scripts/build-manifest.mjs           write the manifest
//   node scripts/build-manifest.mjs --check   fail if the committed manifest is stale
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { createHash } from 'node:crypto'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { resolveRepoPath, specifiers, targetOf } from '../cli/lib/transform.mjs'
import { AFTER, BEFORE, SPLIT, ownership, splitStyles } from './css-parts.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const out = join(root, 'cli/manifest.json')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

const isSource = (p) =>
  /\.(tsx?|css)$/.test(p) && !/\.(test|stories)\.tsx?$/.test(p) && !p.endsWith('.d.ts')

const PARTS = 'src/styles/parts'
// Not copied: the split stylesheets (their parts are) and the package's own entry points.
const NOT_COPIED = new Set([
  ...SPLIT.map((f) => `src/styles/${f}.css`),
  'src/styles/liquid-glass.css',
  'src/styles/index.css',
])

function walk(dir) {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const p = `${dir}/${name}`
    if (p === PARTS || NOT_COPIED.has(p)) return []
    return statSync(join(root, p)).isDirectory() ? walk(p) : isSource(p) ? [p] : []
  })
}

const files = [
  ...walk('src/components'),
  ...walk('src/lib'),
  ...walk('src/theme'),
  ...walk('src/vendor'),
  ...walk('src/styles'),
  'src/preset.ts',
].sort()
const known = new Set(files)
const generated = new Map() // part path -> css, not read from disk
const read = (p) => generated.get(p) ?? readFileSync(join(root, p), 'utf8')

/** Direct imports of one file: repository files and bare npm package names. */
function importsOf(p) {
  const local = []
  const npm = []
  if (p.endsWith('.css')) {
    for (const m of read(p).matchAll(/@import\s+['"](\.[^'"]+)['"]/g)) {
      const r = resolveRepoPath(p, m[1], known)
      if (r) local.push(r)
    }
    return { local, npm }
  }
  for (const spec of specifiers(read(p))) {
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
// ThemeProvider and accent tokens, GlassSurface, the base CSS (tokens, the glass engine, theme,
// vibrancy, accessibility and performance-mode rules) and the Tailwind v3 preset. Each
// component brings its own CSS part (see scripts/css-parts.mjs).
const CORE_SEEDS = [
  'src/lib/cn.ts',
  'src/lib/cx.ts',
  'src/theme/index.ts',
  'src/components/GlassSurface/index.ts',
  'src/preset.ts',
  ...files.filter((p) => p.startsWith('src/vendor/liqui/')),
  ...files.filter((p) => p.startsWith('src/styles/')),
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
  const m = p.match(/^src\/components\/([^/]+)\//)
  itemOf.set(p, m ? m[1] : `lib/${p.replace(/^src\/lib\//, '').replace(/\.tsx?$/, '')}`)
}

const peer = new Set(Object.keys(pkg.peerDependencies ?? {}))
const versions = { ...pkg.dependencies }
const items = {}
for (const [p, name] of [...itemOf].sort(([a], [b]) => a.localeCompare(b))) {
  const item = (items[name] ??= {
    name,
    kind: name === 'core' ? 'core' : name.startsWith('lib/') ? 'lib' : 'component',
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
// CSS parts: who renders which lg-* class (a helper's classes count for the components that use
// it; stories only claim classes no component uses, e.g. for content inside a PreviewCard).
const sources = {}
for (const [p, name] of itemOf) {
  if (!/\.tsx?$/.test(p)) continue
  sources[name] = `${sources[name] ?? ''}\n${read(p)}`
}
const stories = {}
for (const name of readdirSync(join(root, 'src/components'))) {
  const dir = join(root, 'src/components', name)
  for (const f of readdirSync(dir)) {
    if (f.endsWith('.stories.tsx'))
      stories[name] = `${stories[name] ?? ''}\n${readFileSync(join(dir, f), 'utf8')}`
  }
}
const users = (lib) => {
  const out = new Set()
  const queue = [lib]
  while (queue.length) {
    const n = queue.pop()
    for (const i of Object.values(items)) {
      if (i.deps.has(n) && !out.has(i.name)) {
        out.add(i.name)
        queue.push(i.name)
      }
    }
  }
  return [...out].filter((n) => items[n].kind === 'component')
}
const baseOwners = ownership(sources, stories)
const ownersOf = (token) => {
  const out = new Set()
  for (const n of baseOwners(token)) {
    if (n.startsWith('lib/')) for (const u of users(n)) out.add(u)
    else out.add(n)
  }
  return out
}
const { parts, order } = splitStyles(read, ownersOf)
// A shared part is named after its owners; past three, after the first two and a short hash
// of all of them, so paths stay short (Windows) and stable.
const sharedName = (owners) => {
  const low = owners.map((o) => o.toLowerCase())
  if (low.length <= 3) return low.join('-')
  const hash = createHash('sha1').update(owners.join('+')).digest('hex').slice(0, 6)
  return `${low[0]}-${low[1]}-and-${low.length - 2}-more-${hash}`
}
const partPath = (part) =>
  part.owners.length <= 1
    ? `${PARTS}/${part.name}.css`
    : `${PARTS}/shared/${sharedName(part.owners)}.css`
for (const part of parts.values()) {
  const p = partPath(part)
  generated.set(p, part.css)
  const name = !part.owners.length
    ? 'core'
    : part.owners.length === 1
      ? part.owners[0]
      : `css/${sharedName(part.owners)}`
  const item = (items[name] ??= {
    name,
    kind: 'css',
    files: [],
    deps: new Set(['core']),
    npm: {},
  })
  item.files.push({ path: p, target: targetOf(p) })
  if (part.owners.length > 1) for (const o of part.owners) items[o].deps.add(name)
}
// The CLI writes styles/liquid-glass.css: these, in this order, the ones that are installed.
const styles = {
  entry: 'styles/liquid-glass.css',
  order: [
    ...BEFORE.map(targetOf),
    ...order.map((n) => targetOf(partPath(parts.get(n)))),
    ...AFTER.map(targetOf),
  ],
}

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
const rank = { core: 0, component: 1, lib: 2, css: 3 }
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

function walkAll(dir) {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const p = `${dir}/${name}`
    return statSync(join(root, p)).isDirectory() ? walkAll(p) : [p]
  })
}

if (process.argv.includes('--check')) {
  let current = ''
  try {
    current = readFileSync(out, 'utf8')
  } catch {
    // missing counts as stale
  }
  const onDisk = existsSync(join(root, PARTS))
    ? walkAll(PARTS).filter((p) => p.endsWith('.css'))
    : []
  const stale =
    onDisk.length !== generated.size ||
    [...generated].some(
      ([p, css]) => !existsSync(join(root, p)) || readFileSync(join(root, p), 'utf8') !== css,
    )
  if (current !== json || stale) {
    console.error(
      `${current !== json ? 'cli/manifest.json' : PARTS} is out of date: run \`npm run manifest\` and commit it.`,
    )
    process.exit(1)
  }
  console.log('cli/manifest.json is up to date.')
} else {
  rmSync(join(root, PARTS), { recursive: true, force: true })
  for (const [p, css] of generated) {
    mkdirSync(join(root, p, '..'), { recursive: true })
    writeFileSync(join(root, p), css)
  }
  writeFileSync(out, json)
  const count = (k) => Object.values(sorted).filter((i) => i.kind === k).length
  console.log(
    `Wrote ${relative(root, out)}: ${count('component')} components, ${count('lib')} helpers, ` +
      `${sorted.core.files.length} core files, ${generated.size} CSS parts.`,
  )
}
