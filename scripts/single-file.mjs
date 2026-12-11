// Single-file versions of the components: one `<Name>.tsx` with every source file the component
// needs inlined (the glass engine, helpers, the other primitives it builds on), and one
// `<Name>.css` with its styles. Only React and npm packages stay imports.
//
//   node scripts/single-file.mjs                 write generated/single-file/ (what the docs site serves)
//   node scripts/single-file.mjs --check         write them, then type-check every file with tsc
//   node scripts/single-file.mjs Dialog Select   only these
//   node scripts/single-file.mjs --out some/dir
//
// The files are generated, never committed: `npm run storybook` and `npm run build-storybook`
// run this first, CI runs `--check` and builds a fresh Vite + Tailwind v4 app from a few of them
// (scripts/single-smoke.mjs), so they cannot drift from the source.
//
// How a component is merged
//   - Which code goes in: tree-shaken from the entry's exports (src/components/<Name>/index.ts).
//     Only declarations the component actually reaches are kept, so the result passes
//     noUnusedLocals in the consuming app.
//   - Files are placed dependencies first; every declaration keeps its name unless two files
//     declare the same one, then the later one becomes `name__File`. Renames are made through
//     the TypeScript checker (symbols, not text), so shadowed or shorthand uses are handled.
//   - Imports of npm packages are merged into one block at the top.
//   - The CSS is the CLI's closure for the component (base + its parts, in the manifest's
//     cascade order) concatenated into `<Name>.css`, and the .tsx starts with `import './<Name>.css'`.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import prettier from 'prettier'
import ts from 'typescript'
import { resolveItems } from '../cli/lib/transform.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const manifest = JSON.parse(readFileSync(join(root, 'cli/manifest.json'), 'utf8'))
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

const args = process.argv.slice(2)
const flagValue = (name) => {
  const i = args.indexOf(name)
  return i === -1 ? null : args[i + 1]
}
const check = args.includes('--check')
const outDir = resolve(root, flagValue('--out') ?? 'generated/single-file')
const only = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--out')

const sourceFiles = Object.values(manifest.items)
  .flatMap((i) => i.files.map((f) => f.path))
  .filter((p) => /\.tsx?$/.test(p))
const known = new Set(sourceFiles)

// ---------------------------------------------------------------------------------------------
// One TypeScript program over every copyable source file.
const configPath = join(root, 'tsconfig.json')
const parsed = ts.parseJsonConfigFileContent(
  ts.readConfigFile(configPath, ts.sys.readFile).config,
  ts.sys,
  root,
)
const program = ts.createProgram(
  sourceFiles.map((p) => join(root, p)),
  parsed.options,
)
const checker = program.getTypeChecker()
const repoPath = (sf) => relative(root, sf.fileName).split('\\').join('/')
const fileOf = (p) => program.getSourceFile(join(root, p))
const isRepoFile = (sf) => !!sf && known.has(repoPath(sf))

const isRelative = (spec) => spec.startsWith('.')
const importDeclOf = (node) => {
  for (let n = node; n; n = n.parent) if (ts.isImportDeclaration(n)) return n
  return null
}
const topStatement = (node) => {
  let n = node
  while (n.parent && !ts.isSourceFile(n.parent)) n = n.parent
  return n
}

/** True for a declaration made directly in a module's scope (not a local, member or property). */
function isTopLevelDeclaration(decl) {
  let n = decl
  while (
    n &&
    (ts.isBindingElement(n) || ts.isArrayBindingPattern(n) || ts.isObjectBindingPattern(n))
  )
    n = n.parent
  if (n && ts.isVariableDeclaration(n))
    return !!n.parent.parent.parent && ts.isSourceFile(n.parent.parent.parent)
  return !!n && !!n.parent && ts.isSourceFile(n.parent)
}

/** What an identifier stands for: a top-level declaration of ours, or an npm import binding. */
function targetOf(id) {
  if (ts.isModuleDeclaration(id.parent) && id.parent.flags & ts.NodeFlags.GlobalAugmentation)
    return null
  let sym
  if (ts.isShorthandPropertyAssignment(id.parent) && id.parent.name === id) {
    sym = checker.getShorthandAssignmentValueSymbol(id.parent)
  } else {
    sym = checker.getSymbolAtLocation(id)
  }
  if (!sym) return null
  if (sym.flags & ts.SymbolFlags.Alias) {
    const decl = sym.declarations?.[0]
    const imp = decl && importDeclOf(decl)
    if (imp && !isRelative(imp.moduleSpecifier.text)) return { external: external(decl, imp, sym) }
    if (decl && ts.isNamespaceImport(decl)) {
      throw new Error(`${repoPath(id.getSourceFile())}: namespace import of a local module`)
    }
    sym = checker.getAliasedSymbol(sym)
  }
  const decl = sym.declarations?.[0]
  if (!decl || !isRepoFile(decl.getSourceFile())) {
    // Only names that live in the global scope (lib.dom, ...) can be shadowed by a declaration.
    const global = !!decl && !ts.isExternalModule(decl.getSourceFile()) && !sym.parent
    return { global: sym.name, lib: global }
  }
  if (!sym.declarations.every(isTopLevelDeclaration)) return null // a local or a property
  return { symbol: sym }
}

const externals = new Map() // key -> { module, kind, imported, locals:Set, typeOnly }
const externalOfSymbol = new Map() // import binding symbol -> external record
function external(decl, imp, sym) {
  if (externalOfSymbol.has(sym)) return externalOfSymbol.get(sym)
  const module = imp.moduleSpecifier.text
  let kind
  let imported
  let typeOnly = !!imp.importClause?.isTypeOnly
  if (ts.isImportSpecifier(decl)) {
    kind = 'named'
    imported = (decl.propertyName ?? decl.name).text
    typeOnly ||= decl.isTypeOnly
  } else if (ts.isNamespaceImport(decl)) {
    kind = 'namespace'
    imported = '*'
  } else {
    kind = 'default'
    imported = 'default'
  }
  const key = `${module}\0${kind}\0${imported}`
  let rec = externals.get(key)
  if (!rec) {
    rec = { key, module, kind, imported, local: decl.name.text, typeOnly: true, name: null }
    externals.set(key, rec)
  }
  rec.typeOnly &&= typeOnly
  externalOfSymbol.set(sym, rec)
  return rec
}

/** Statements that run (or declare globals) rather than declare a name: kept with their file. */
function isSideEffect(stmt) {
  if (ts.isImportDeclaration(stmt) || ts.isExportDeclaration(stmt) || ts.isExportAssignment(stmt))
    return false
  if (ts.isModuleDeclaration(stmt)) return !!(stmt.flags & ts.NodeFlags.GlobalAugmentation)
  if (
    ts.isVariableStatement(stmt) ||
    ts.isFunctionDeclaration(stmt) ||
    ts.isClassDeclaration(stmt) ||
    ts.isInterfaceDeclaration(stmt) ||
    ts.isTypeAliasDeclaration(stmt) ||
    ts.isEnumDeclaration(stmt)
  )
    return false
  if (
    ts.isExpressionStatement(stmt) &&
    ts.isStringLiteral(stmt.expression) &&
    stmt.expression.text === 'use client'
  )
    return false
  return true
}

// ---------------------------------------------------------------------------------------------
function build(name) {
  externals.clear()
  externalOfSymbol.clear()
  const entryPath = `src/components/${name}/index.ts`
  const entry = fileOf(entryPath)
  if (!entry) throw new Error(`${name}: no ${entryPath}`)

  // Roots: what the entry exports (re-exports resolved to the declaring symbol).
  const moduleSymbol = checker.getSymbolAtLocation(entry)
  const entryExports = checker.getExportsOfModule(moduleSymbol).map((s) => {
    const resolved = s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s
    return { exported: s.name, symbol: resolved, isType: !(resolved.flags & ts.SymbolFlags.Value) }
  })
  // `declare const x: ...`-style globals have no declaration in our files; not expected here.

  // Liveness: statements reachable from the roots, plus the side-effect statements of any file
  // that contributes something.
  const liveStatements = new Set()
  const liveSymbols = new Set()
  const filesIn = new Set()
  const usedGlobals = new Set()
  const deps = new Map() // file -> Set<file> it needs placed before it
  const queue = []
  const markSymbol = (sym) => {
    if (liveSymbols.has(sym)) return
    liveSymbols.add(sym)
    for (const d of sym.declarations ?? []) {
      if (!isRepoFile(d.getSourceFile())) continue
      markStatement(topStatement(d))
    }
  }
  const markStatement = (stmt) => {
    if (liveStatements.has(stmt)) return
    liveStatements.add(stmt)
    queue.push(stmt)
    const sf = stmt.getSourceFile()
    if (!filesIn.has(sf)) {
      filesIn.add(sf)
      for (const s of sf.statements) if (isSideEffect(s)) markStatement(s)
    }
  }
  for (const e of entryExports) markSymbol(e.symbol)
  while (queue.length) {
    const stmt = queue.pop()
    const here = stmt.getSourceFile()
    const visit = (node) => {
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return
      if (ts.isIdentifier(node)) {
        const t = targetOf(node)
        if (t?.symbol) {
          markSymbol(t.symbol)
          // Types need no ordering; only values do.
          for (const d of t.symbol.flags & ts.SymbolFlags.Value
            ? (t.symbol.declarations ?? [])
            : []) {
            const there = d.getSourceFile()
            if (there !== here && isRepoFile(there)) {
              if (!deps.has(here)) deps.set(here, new Set())
              deps.get(here).add(there)
            }
          }
        } else if (t?.lib) usedGlobals.add(t.global)
      }
      ts.forEachChild(node, visit)
    }
    visit(stmt)
  }

  // CSS side-effect imports of the files that are in (import './glass.css').
  const cssImports = []
  for (const sf of filesIn) {
    for (const s of sf.statements) {
      if (ts.isImportDeclaration(s) && isRelative(s.moduleSpecifier.text) && !s.importClause) {
        const resolved = join(dirname(repoPath(sf)), s.moduleSpecifier.text)
          .split('\\')
          .join('/')
        if (resolved.endsWith('.css')) cssImports.push(resolved)
      }
    }
  }

  // File order: dependencies first.
  const order = []
  const state = new Map()
  const place = (sf, trail = []) => {
    if (state.get(sf) === 2) return
    if (state.get(sf) === 1) {
      throw new Error(
        `${name}: import cycle ${[...trail, sf].map(repoPath).join(' -> ')}; cannot inline`,
      )
    }
    state.set(sf, 1)
    for (const d of [...(deps.get(sf) ?? [])].sort((a, b) =>
      repoPath(a).localeCompare(repoPath(b)),
    )) {
      place(d, [...trail, sf])
    }
    state.set(sf, 2)
    order.push(sf)
  }
  for (const sf of [...filesIn].sort((a, b) => repoPath(a).localeCompare(repoPath(b)))) place(sf)

  // Names: the entry's exports keep theirs, then npm bindings, then the rest in file order.
  const taken = new Set(usedGlobals)
  const nameOf = new Map() // symbol -> final name
  const claim = (wanted, hint) => {
    let n = wanted
    if (taken.has(n)) n = `${wanted}__${hint}`
    for (let i = 2; taken.has(n); i++) n = `${wanted}__${hint}${i}`
    taken.add(n)
    return n
  }
  const hintOf = (sf) =>
    repoPath(sf)
      .split('/')
      .pop()
      .replace(/\.\w+$/, '')
      .replace(/\W/g, '_')
  for (const e of entryExports) {
    if (!nameOf.has(e.symbol)) {
      taken.delete(e.exported) // `taken` may hold a global of the same name; a declaration shadows it
      nameOf.set(e.symbol, claim(e.exported, 'x'))
    }
  }
  // External bindings used by live statements: collect by walking.
  const usedExternals = new Set()
  for (const stmt of liveStatements) {
    const visit = (node) => {
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return
      if (ts.isIdentifier(node)) {
        const t = targetOf(node)
        if (t?.external) usedExternals.add(t.external)
      }
      ts.forEachChild(node, visit)
    }
    visit(stmt)
  }
  for (const rec of [...usedExternals].sort((a, b) => a.key.localeCompare(b.key))) {
    rec.name = claim(rec.local, 'import')
  }
  const declaredNames = (stmt) => {
    const out = []
    const add = (n) => ts.isIdentifier(n) && out.push(n)
    const binding = (b) => {
      if (ts.isIdentifier(b)) out.push(b)
      else for (const el of b.elements) if (!ts.isOmittedExpression(el)) binding(el.name)
    }
    if (ts.isVariableStatement(stmt))
      for (const d of stmt.declarationList.declarations) binding(d.name)
    else if (
      (ts.isFunctionDeclaration(stmt) ||
        ts.isClassDeclaration(stmt) ||
        ts.isInterfaceDeclaration(stmt) ||
        ts.isTypeAliasDeclaration(stmt) ||
        ts.isEnumDeclaration(stmt) ||
        ts.isModuleDeclaration(stmt)) &&
      stmt.name
    )
      add(stmt.name)
    return out
  }
  for (const sf of order) {
    for (const stmt of sf.statements) {
      if (!liveStatements.has(stmt)) continue
      if (ts.isModuleDeclaration(stmt) && stmt.flags & ts.NodeFlags.GlobalAugmentation) continue
      for (const id of declaredNames(stmt)) {
        const sym = checker.getSymbolAtLocation(id)
        if (sym && !nameOf.has(sym)) nameOf.set(sym, claim(id.text, hintOf(sf)))
      }
    }
  }

  // Emit.
  let useClient = false
  const parts = []
  for (const sf of order) {
    const text = sf.text
    const body = []
    for (const stmt of sf.statements) {
      if (
        ts.isExpressionStatement(stmt) &&
        ts.isStringLiteral(stmt.expression) &&
        stmt.expression.text === 'use client'
      ) {
        useClient = true
        continue
      }
      if (!liveStatements.has(stmt)) continue
      if (ts.isImportDeclaration(stmt) || ts.isExportDeclaration(stmt)) continue
      if (ts.isExportAssignment(stmt)) throw new Error(`${repoPath(sf)}: export default`)
      const edits = []
      const mods = ts.canHaveModifiers(stmt) ? ts.getModifiers(stmt) : undefined
      for (const m of mods ?? []) {
        if (m.kind === ts.SyntaxKind.ExportKeyword) {
          if (mods.some((x) => x.kind === ts.SyntaxKind.DefaultKeyword))
            throw new Error(`${repoPath(sf)}: export default`)
          let end = m.end
          while (/\s/.test(text[end])) end++
          edits.push({ start: m.getStart(), end, text: '' })
        }
      }
      const visit = (node) => {
        if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return
        if (ts.isIdentifier(node)) {
          const t = targetOf(node)
          const to = t?.symbol ? nameOf.get(t.symbol) : t?.external?.name
          if (t?.symbol && to === undefined) {
            throw new Error(`${repoPath(sf)}: ${node.text} is used but was not placed`)
          }
          if (to && to !== node.text) {
            const p = node.parent
            if (ts.isShorthandPropertyAssignment(p) && p.name === node) {
              edits.push({ start: node.getStart(), end: node.end, text: `${node.text}: ${to}` })
            } else if (ts.isBindingElement(p) && p.name === node && !p.propertyName) {
              edits.push({ start: node.getStart(), end: node.end, text: `${node.text}: ${to}` })
            } else {
              edits.push({ start: node.getStart(), end: node.end, text: to })
            }
          }
        }
        ts.forEachChild(node, visit)
      }
      visit(stmt)
      let chunk = text.slice(stmt.getFullStart(), stmt.end)
      const base = stmt.getFullStart()
      for (const e of edits.sort((a, b) => b.start - a.start)) {
        chunk = chunk.slice(0, e.start - base) + e.text + chunk.slice(e.end - base)
      }
      body.push(chunk.replace(/^\s*\n/, ''))
    }
    if (body.length) parts.push(`\n// ── ${repoPath(sf)} ──\n${body.join('\n')}`)
  }

  // Imports of npm packages, merged.
  const byModule = new Map()
  for (const rec of usedExternals) {
    if (!byModule.has(rec.module)) byModule.set(rec.module, [])
    byModule.get(rec.module).push(rec)
  }
  const importLines = []
  const modules = [...byModule.keys()].sort((a, b) => {
    const rank = (m) => (m === 'react' ? 0 : m.startsWith('react') ? 1 : 2)
    return rank(a) - rank(b) || a.localeCompare(b)
  })
  const npm = {}
  for (const module of modules) {
    const recs = byModule.get(module)
    const pkgName = module.startsWith('@')
      ? module.split('/').slice(0, 2).join('/')
      : module.split('/')[0]
    if (pkgName !== 'react' && pkgName !== 'react-dom') {
      const range = pkg.dependencies?.[pkgName]
      if (!range) throw new Error(`${name}: ${module} is not a dependency in package.json`)
      npm[pkgName] = range
    }
    const all = recs.every((r) => r.typeOnly)
    const def = recs.find((r) => r.kind === 'default')
    const ns = recs.find((r) => r.kind === 'namespace')
    const named = recs
      .filter((r) => r.kind === 'named')
      .sort((a, b) => a.imported.localeCompare(b.imported))
      .map((r) => {
        const t = !all && r.typeOnly ? 'type ' : ''
        return r.name === r.imported ? `${t}${r.imported}` : `${t}${r.imported} as ${r.name}`
      })
    const head = `import ${all ? 'type ' : ''}`
    if (ns) importLines.push(`${head}* as ${ns.name} from '${module}'`)
    if (def || named.length) {
      const bits = [def ? def.name : null, named.length ? `{ ${named.join(', ')} }` : null]
      importLines.push(`${head}${bits.filter(Boolean).join(', ')} from '${module}'`)
    }
  }

  const exportList = entryExports
    .map((e) => {
      const local = nameOf.get(e.symbol)
      const t = e.isType ? 'type ' : ''
      return local === e.exported ? `${t}${e.exported}` : `${t}${local} as ${e.exported}`
    })
    .sort((a, b) => a.replace(/^type /, '').localeCompare(b.replace(/^type /, '')))

  // CSS: the CLI's closure for this component, in the manifest's cascade order.
  const { items } = resolveItems(manifest, [name === 'GlassSurface' ? 'core' : name])
  const wanted = new Set(items.flatMap((i) => i.files.map((f) => f.target)))
  const cssTargets = manifest.styles.order.filter((t) => wanted.has(t))
  const targetToPath = new Map(
    Object.values(manifest.items).flatMap((i) => i.files.map((f) => [f.target, f.path])),
  )
  const cssPaths = [
    ...cssTargets.map((t) => targetToPath.get(t)),
    ...cssImports.filter((p) => !cssTargets.some((t) => targetToPath.get(t) === p)),
  ]
  const css = cssPaths
    .map((p) => `/* ── ${p} ── */\n${readFileSync(join(root, p), 'utf8').trimEnd()}\n`)
    .join('\n')

  const header = `// ${name}: single-file version of liquid-glass-elements v${pkg.version}.
// Generated by scripts/single-file.mjs from the source in https://github.com/kejie1/liquid-glass-ui
// (MIT). Do not edit by hand: copy ${name}.tsx and ${name}.css together.
//
//   npm install ${Object.entries(npm)
    .concat([['react', '^18.2.0 || ^19.0.0']])
    .map(([n, v]) => `${n}@${/\s/.test(v) ? `"${v}"` : v}`)
    .join(' ')}
//
// The styles are in ${name}.css (imported below). A component pasted from another single file
// carries its own copy of the glass engine and its own theme context, so \`ThemeProvider\` from
// one file does not reach another file's components; use the .dark class and data-accent
// attributes (see the docs) when you mix them, or \`npx liquid-glass-elements add\` to share one.`
  const source = [
    useClient ? `'use client'\n` : '',
    header,
    '',
    `import './${name}.css'`,
    ...importLines,
    ...parts,
    '',
    `export { ${exportList.join(', ')} }`,
    '',
  ].join('\n')
  const cssBanner = `/* ${name}: styles for ${name}.tsx (liquid-glass-elements v${pkg.version}, MIT).
 * Generated by scripts/single-file.mjs: the base (tokens, glass engine, accessibility) and
 * the parts this component uses, in cascade order. Plain CSS, no Tailwind directives: import it
 * once from ${name}.tsx (already done) or from your app's entry. */\n\n`
  return { source, css: cssBanner + css, npm, cssPaths }
}

// ---------------------------------------------------------------------------------------------
const prettierConfig = await prettier.resolveConfig(join(root, 'package.json'))
const names = [
  'GlassSurface',
  ...Object.values(manifest.items)
    .filter((i) => i.kind === 'component')
    .map((i) => i.name),
]
const targets = only.length ? only : names
for (const n of targets) {
  if (!names.includes(n)) {
    console.error(`Unknown component: ${n}`)
    process.exit(1)
  }
}

rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })
const index = { version: pkg.version, files: {} }
const written = []
for (const n of targets) {
  const { source, css, npm } = build(n)
  const tsx = await prettier.format(source, { ...prettierConfig, parser: 'typescript' })
  writeFileSync(join(outDir, `${n}.tsx`), tsx)
  writeFileSync(join(outDir, `${n}.css`), css)
  written.push(join(outDir, `${n}.tsx`))
  index.files[n] = {
    tsx: `${n}.tsx`,
    css: `${n}.css`,
    bytes: { tsx: Buffer.byteLength(tsx), css: Buffer.byteLength(css) },
    hash: createHash('sha1').update(tsx).update(css).digest('hex').slice(0, 10),
    npm,
  }
}
writeFileSync(join(outDir, 'index.json'), `${JSON.stringify(index, null, 2)}\n`)
const total = Object.values(index.files).reduce((s, f) => s + f.bytes.tsx + f.bytes.css, 0)
console.log(
  `Wrote ${targets.length} single-file components to ${relative(root, outDir) || '.'} (${(total / 1024).toFixed(0)} kB).`,
)

if (check) {
  // Every generated file must type-check on its own, with the repo's strict options.
  const options = { ...parsed.options, noEmit: true }
  // What a Vite app's vite-env.d.ts provides: `import './x.css'` and friends.
  const env = join(outDir, '__vite-env.d.ts')
  writeFileSync(env, '/// <reference types="vite/client" />\n')
  const checkProgram = ts.createProgram([...written, env], options)
  const diagnostics = ts.getPreEmitDiagnostics(checkProgram)
  rmSync(env)
  if (diagnostics.length) {
    const host = {
      getCanonicalFileName: (f) => f,
      getCurrentDirectory: () => root,
      getNewLine: () => '\n',
    }
    console.error(ts.formatDiagnostics(diagnostics.slice(0, 40), host))
    console.error(`\u2716 ${diagnostics.length} type errors in the single-file output`)
    process.exit(1)
  }
  console.log(`\u2714 ${written.length} single files type-check`)
}
