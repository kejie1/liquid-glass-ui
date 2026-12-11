// Pure helpers shared by the CLI (Node) and the docs site (browser): where a source file lands
// in the user's project, and how its imports are rewritten. No Node APIs in this file.

export const DEFAULT_DIR = 'src/components/liquid-glass'

/** Matches the module specifier of import / export-from / side-effect import / import(). */
const SPECIFIER =
  /(\b(?:import|export)\s+(?:type\s+)?[^'";]*?\bfrom\s*|\bimport\s*\(?\s*)(['"])([^'"]+)\2/g

const posix = {
  dirname: (p) => (p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : ''),
  normalize(p) {
    const out = []
    for (const part of p.split('/')) {
      if (part === '' || part === '.') continue
      if (part === '..') out.pop()
      else out.push(part)
    }
    return out.join('/')
  },
  relative(from, to) {
    const a = from ? from.split('/') : []
    const b = to.split('/')
    while (a.length && b.length && a[0] === b[0]) {
      a.shift()
      b.shift()
    }
    const rel = [...a.map(() => '..'), ...b].join('/')
    return rel.startsWith('.') ? rel : `./${rel}`
  },
}

/** Every module specifier in a source file, in order. */
export function specifiers(code) {
  return [...code.matchAll(SPECIFIER)].map((m) => m[3])
}

/**
 * Where a repository file goes, relative to the user's components directory:
 * src/components/Button/Button.tsx → Button/Button.tsx, src/lib/cn.ts → lib/cn.ts,
 * src/preset.ts → tailwind-preset.ts. Everything else keeps its path under src/.
 */
export function targetOf(repoPath) {
  if (repoPath === 'src/preset.ts') return 'tailwind-preset.ts'
  return repoPath.replace(/^src\/components\//, '').replace(/^src\//, '')
}

/** Resolve a relative specifier of `fromRepoPath` against the set of known repository files. */
export function resolveRepoPath(fromRepoPath, spec, known) {
  const base = posix.normalize(`${posix.dirname(fromRepoPath)}/${spec}`)
  const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`]
  return candidates.find((c) => known.has(c)) ?? null
}

const stripModule = (p) => p.replace(/\.(tsx?|mjs|js)$/, '').replace(/\/index$/, '')

/**
 * Rewrite the relative imports of one file for its new home. With an `alias` (e.g.
 * "@/components/liquid-glass"), imports that leave the file's own folder use the alias; imports
 * inside the folder stay relative. Without one, every import is relative.
 */
export function rewriteImports(code, repoPath, known, { alias } = {}) {
  const from = targetOf(repoPath)
  const fromDir = posix.dirname(from)
  const top = (p) => p.split('/')[0]
  return code.replace(SPECIFIER, (whole, head, quote, spec) => {
    if (!spec.startsWith('.')) return whole
    const resolved = resolveRepoPath(repoPath, spec, known)
    if (!resolved) return whole
    const to = targetOf(resolved)
    const isCss = to.endsWith('.css')
    const moduleTo = isCss ? to : stripModule(to)
    let next
    if (alias && (top(to) !== top(from) || !fromDir)) {
      next = `${alias.replace(/\/$/, '')}/${moduleTo}`
    } else {
      next = posix.relative(fromDir, moduleTo)
    }
    return `${head}${quote}${next}${quote}`
  })
}

/** The banner put on top of every copied file. */
export function banner(repoPath, { version, ref } = {}) {
  const at = ref ? `@${ref}` : version ? ` v${version}` : ''
  const text = `liquid-glass-elements${at} · ${repoPath} · MIT · https://github.com/kejie1/liquid-glass-ui`
  return repoPath.endsWith('.css') ? `/* ${text} */\n` : `// ${text}\n`
}

/** The file as it is written into the user's project. */
export function transformFile(code, repoPath, known, options = {}) {
  const body = repoPath.endsWith('.css') ? code : rewriteImports(code, repoPath, known, options)
  return banner(repoPath, options) + body
}

/** Resolve item names (case/dash-insensitive) and their dependencies, core first. */
export function normalizeName(name) {
  return String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

export function resolveItems(manifest, names) {
  const byKey = new Map()
  for (const i of Object.values(manifest.items)) {
    for (const key of [i.name, ...(i.provides ?? [])]) byKey.set(normalizeName(key), i)
  }
  const order = []
  const seen = new Set()
  const missing = []
  const visit = (item) => {
    if (seen.has(item.name)) return
    seen.add(item.name)
    for (const dep of item.deps) visit(manifest.items[dep])
    order.push(item)
  }
  for (const name of names) {
    const item = manifest.items[name] ?? byKey.get(normalizeName(name))
    if (item) visit(item)
    else missing.push(name)
  }
  return { items: order, missing }
}

/** npm packages (name → range) needed by a set of items. */
export function npmDeps(items) {
  const out = {}
  for (const item of items) Object.assign(out, item.npm)
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)))
}

/** Markers around the imports the CLI manages in the generated styles entry. */
export const STYLES_START = '/* liquid-glass-elements:start (written by `init` / `add`) */'
export const STYLES_END = '/* liquid-glass-elements:end */'

/**
 * The managed import block of the styles entry (styles/liquid-glass.css): the base stylesheets
 * and the installed components' parts, in cascade order. `has(target)` tells which are present.
 */
export function stylesBlock(manifest, has) {
  const { entry, order } = manifest.styles
  const dir = posix.dirname(entry)
  const lines = order.filter((t) => has(t)).map((t) => `@import '${posix.relative(dir, t)}';`)
  return [STYLES_START, ...lines, STYLES_END].join('\n')
}

/** The styles entry with its managed block replaced (or the whole file, when it is new). */
export function stylesEntry(manifest, has, current) {
  const block = stylesBlock(manifest, has)
  if (current != null) {
    const start = current.indexOf(STYLES_START)
    const end = current.indexOf(STYLES_END)
    if (start !== -1 && end > start) {
      return current.slice(0, start) + block + current.slice(end + STYLES_END.length)
    }
  }
  return `/* Liquid Glass styles: the base and each installed component's CSS, in cascade order.
 * Import this file once, after Tailwind. \`init\` and \`add\` rewrite the block between the
 * markers; add your own rules below it (or in your own stylesheet). */
${block}
`
}
