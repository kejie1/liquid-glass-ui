// Lists the props that have no documentation, so a docs audit does not depend on reading 57 pages.
// It reads the TypeScript source the same way the props tables do (react-docgen-typescript in
// .storybook/main.ts) and llms-full.txt does (scripts/llms.mjs): every value export of every
// component folder that takes props, and the props it declares in this repo (the HTML and React
// attributes and the Radix primitives' own props are documented where they come from).
//
// A prop is undocumented when
//   - it has no JSDoc description (for a union of prop types, on any of the members), or
//   - the component gives it a default (`{ size = 'md' }` in the parameter, or in a
//     `const { … } = props` in the body) and the JSDoc does not say what the default is: an
//     `@default` tag, or the word "default" / "defaults" / "默认" in the description.
// It also checks that every component folder has a stories file with a docs page (the page,
// its usage section and props table are generated from it; see .storybook/preview.tsx).
//
//   node scripts/props-docs.mjs            print the undocumented props and a summary
//   node scripts/props-docs.mjs --check    the same, and exit 1 if any are found (CI)
//   node scripts/props-docs.mjs --json     machine-readable output
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root = fileURLToPath(new URL('..', import.meta.url))
const args = process.argv.slice(2)
const CHECK = args.includes('--check')
const JSON_OUT = args.includes('--json')

const folders = readdirSync(join(root, 'src/components'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(root, 'src/components', d.name, 'index.ts')))
  .map((d) => d.name)
  .sort()

const parsed = ts.parseJsonConfigFileContent(
  ts.readConfigFile(join(root, 'tsconfig.json'), ts.sys.readFile).config,
  ts.sys,
  root,
)
const program = ts.createProgram(
  folders.map((f) => join(root, 'src/components', f, 'index.ts')),
  { ...parsed.options, noEmit: true },
)
const checker = program.getTypeChecker()
const SRC = join(root, 'src') + '/'
const inRepo = (sf) => sf && !sf.isDeclarationFile && sf.fileName.startsWith(SRC)

const DEFAULT_WORD = /@default\b|\bdefaults?\b|默认/i

/** Destructuring defaults of a component implementation: `{ name: initializer text }`. */
function defaultsOf(decl) {
  const out = {}
  let fn
  const unwrap = (node) => {
    while (node && (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)))
      node = node.expression
    if (!node) return undefined
    if (ts.isFunctionExpression(node) || ts.isArrowFunction(node)) return node
    // forwardRef(…), memo(forwardRef(…)), Object.assign(Root, { … })
    if (ts.isCallExpression(node)) {
      for (const a of node.arguments) {
        const f = unwrap(a)
        if (f) return f
      }
    }
    if (ts.isIdentifier(node)) {
      const sym = checker.getSymbolAtLocation(node)
      const d = sym?.declarations?.[0]
      if (d && d !== decl) return implOf(d)
    }
    return undefined
  }
  const implOf = (d) => {
    if (ts.isFunctionDeclaration(d)) return d
    if (ts.isVariableDeclaration(d)) return unwrap(d.initializer)
    return undefined
  }
  fn = implOf(decl)
  if (!fn?.parameters?.length) return out
  const collect = (pattern) => {
    for (const el of pattern.elements) {
      if (el.dotDotDotToken || !el.initializer) continue
      const name = (el.propertyName ?? el.name).getText()
      out[name.replace(/^['"]|['"]$/g, '')] = el.initializer.getText()
    }
  }
  const p = fn.parameters[0]
  if (ts.isObjectBindingPattern(p.name)) collect(p.name)
  else if (ts.isIdentifier(p.name) && fn.body) {
    const param = p.name.text
    const visit = (n) => {
      if (
        ts.isVariableDeclaration(n) &&
        ts.isObjectBindingPattern(n.name) &&
        n.initializer &&
        ts.isIdentifier(n.initializer) &&
        n.initializer.text === param
      )
        collect(n.name)
      if (!ts.isFunctionLike(n) || n === fn) ts.forEachChild(n, visit)
    }
    ts.forEachChild(fn.body, visit)
  }
  return out
}

function docOf(sym) {
  const text = ts.displayPartsToString(sym.getDocumentationComment(checker)).trim()
  const tags = sym
    .getJsDocTags(checker)
    .map((t) => `@${t.name} ${ts.displayPartsToString(t.text ?? [])}`)
    .join(' ')
  return { text, tags }
}

/** The props of one component export, or null when it is not a component. */
function propsOf(sym, decl) {
  const type = checker.getTypeOfSymbolAtLocation(sym, decl)
  const sig = type.getCallSignatures()[0]
  const param = sig?.getParameters()[0]
  if (!param) return null
  const propsType = checker.getTypeOfSymbolAtLocation(param, decl)
  if (!(propsType.flags & ts.TypeFlags.Object) && !propsType.isUnionOrIntersection()) return null
  const members = propsType.isUnion() ? propsType.types : [propsType]
  const rows = new Map()
  for (const member of members) {
    for (const p of checker.getPropertiesOfType(member)) {
      const decls = (p.declarations ?? []).filter((d) => inRepo(d.getSourceFile()))
      if (!decls.length) continue
      const { text, tags } = docOf(p)
      const row = rows.get(p.getName()) ?? {
        name: p.getName(),
        documented: true,
        doc: '',
        where: `${relative(root, decls[0].getSourceFile().fileName)}:${
          decls[0].getSourceFile().getLineAndCharacterOfPosition(decls[0].getStart()).line + 1
        }`,
      }
      if (!text) row.documented = false
      row.doc = [row.doc, text, tags].filter(Boolean).join(' ')
      rows.set(p.getName(), row)
    }
  }
  return [...rows.values()]
}

const report = []
for (const folder of folders) {
  const file = program.getSourceFile(join(root, 'src/components', folder, 'index.ts'))
  const mod = checker.getSymbolAtLocation(file)
  const stories = join(root, 'src/components', folder, `${folder}.stories.tsx`)
  const page = existsSync(stories)
    ? !/tags:\s*\[[^\]]*['"]!autodocs['"]/.test(
        readFileSync(stories, 'utf8').split('\n} satisfies Meta')[0],
      )
    : false
  const entry = { folder, page, exports: [] }
  for (const exp of checker.getExportsOfModule(mod)) {
    if (!/^[A-Z]/.test(exp.getName())) continue
    const real = exp.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exp) : exp
    if (!(real.flags & ts.SymbolFlags.Value)) continue
    const decl = real.declarations?.[0]
    if (!decl) continue
    const props = propsOf(real, decl)
    if (!props) continue
    const defaults = defaultsOf(decl)
    const missing = []
    for (const p of props) {
      const def = defaults[p.name]
      if (!p.documented) missing.push({ ...p, problem: 'no description', default: def })
      else if (def !== undefined && !DEFAULT_WORD.test(p.doc))
        missing.push({ ...p, problem: `default ${def} not documented`, default: def })
    }
    entry.exports.push({ name: exp.getName(), props: props.length, missing })
  }
  report.push(entry)
}

const total = report.flatMap((e) => e.exports).reduce((n, x) => n + x.props, 0)
const missing = report.flatMap((e) =>
  e.exports.flatMap((x) => x.missing.map((m) => ({ folder: e.folder, export: x.name, ...m }))),
)
const noPage = report.filter((e) => !e.page).map((e) => e.folder)
const undescribed = missing.filter((m) => m.problem === 'no description').length

if (JSON_OUT) {
  console.log(JSON.stringify({ folders: folders.length, props: total, missing, noPage }, null, 2))
} else {
  let last
  for (const m of missing) {
    const head = `${m.folder} › ${m.export}`
    if (head !== last) console.log(`\n${head}`)
    last = head
    console.log(`  ${m.name.padEnd(22)} ${m.problem.padEnd(30)} ${m.where}`)
  }
  for (const f of noPage) console.log(`\n${f}: no docs page (src/components/${f}/${f}.stories.tsx)`)
  const components = report.flatMap((e) => e.exports).length
  console.log(
    `\n${folders.length} component folders, ${components} component exports, ${total} props declared in src/.`,
  )
  console.log(
    missing.length || noPage.length
      ? `✖ ${missing.length} undocumented (${undescribed} without a description, ${missing.length - undescribed} without their default); ${noPage.length} folders without a docs page.`
      : '✔ Every prop has a description and every default is documented; every folder has a docs page.',
  )
}
if (CHECK && (missing.length || noPage.length)) process.exit(1)
