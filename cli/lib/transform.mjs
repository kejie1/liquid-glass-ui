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
  const body = repoPath.endsWith('.css')
    ? code
    : rewriteImports(stripStyleImports(code), repoPath, known, options)
  return banner(repoPath, options) + body
}

/**
 * Copied sources carry no CSS of their own (the one stylesheet has it all), so a side-effect
 * import of a stylesheet, like the glass engine's `import './glass.css'`, is dropped.
 */
export function stripStyleImports(code) {
  return code.replace(/^import\s+(['"])\.{1,2}\/[^'"]*\.css\1[ \t]*;?[ \t]*\r?\n/gm, '')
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

/** Markers of the generated styles entry that 0.4 wrote (per-component CSS parts). */
export const LEGACY_STYLES_START = '/* liquid-glass-elements:start (written by `init` / `add`) */'
export const LEGACY_STYLES_END = '/* liquid-glass-elements:end */'

/**
 * The one stylesheet a copied install gets (styles/liquid-glass.css): the library's CSS without
 * Tailwind (tokens, the glass engine, every component, vibrancy, accessibility and performance
 * modes), the files of `manifest.styles.sources` in cascade order. `sources` is
 * `[{ path, code }]`, in that order.
 */
export function buildStylesheet(sources, { version, ref } = {}) {
  const at = ref ? `@${ref}` : version ? ` v${version}` : ''
  const head = `/* liquid-glass-elements${at} · styles/liquid-glass.css · MIT · https://github.com/kejie1/liquid-glass-ui
 *
 * Everything the components look like, in one file: tokens, the glass engine, every component,
 * and the accessibility and performance modes, in cascade order. Import it once, after Tailwind
 * (if you use it). Components are styled by \`lg-*\` classes from this file, not by Tailwind
 * utilities, so there is nothing to scan and no \`@source\` line to add. Edit it freely: it is yours. */
`
  const parts = sources.map(({ path, code }) => {
    const name = path.replace(/^src\/(styles\/)?/, '')
    return `\n/* ── ${name} ${'─'.repeat(Math.max(3, 92 - name.length))} */\n${code.trim()}\n`
  })
  return head + parts.join('')
}
