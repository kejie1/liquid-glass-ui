// The docs site's texts in English and Chinese (the site switches between them, see
// .storybook/i18n.tsx), and the check that none of them is missing a language.
//
// Props tables. Rows come from the TypeScript source through the checker (as llms-full.txt
// does): every value export of every component folder that takes props, with the props it
// declares in this repo and the props of the primitives it builds on (Radix and friends). Plain
// HTML and React attributes are left out (they are passed to the underlying element), except the
// ones a docs page edits live (listed in its stories' meta `argTypes` / `args`).
//
// Descriptions:
//   English  our props: the JSDoc in src/ (the source of truth; it also ships in the .d.ts).
//            library props: i18n/props/en/<Folder>.json, else i18n/props/library.json.
//   Chinese  i18n/props/zh/<Folder>.json, else (library props) i18n/props/library.json.
//   A folder file maps `{ "<Export>": { "<prop>": "…" }, "*": { "<prop>": "…" } }`; `*` is for
//   every export of the folder. library.json maps `"<prop>"`, `"<Interface>.<prop>"` or (HTML
//   attributes) `"dom.<prop>"` to `{ "en": "…", "zh": "…" }`. Translations live outside src/,
//   so the npm package (and the copied source) carries only the English JSDoc.
//
// It also checks the rest of the site in both languages: each component's description
// (i18n/components.json) and accessibility notes (i18n/a11y.json), every story description
// (English JSDoc on the story, Chinese in i18n/stories/zh.json), the docs chrome (i18n/ui.json)
// and every guide page (src/docs/*.mdx is the Chinese, i18n/guides/en/<Page>.mdx the English).
//
//   node scripts/props-docs.mjs            write generated/props/<Folder>.json and report
//   node scripts/props-docs.mjs --check    the same, and exit 1 on any missing description,
//                                          default, translation or docs page (CI)
//   node scripts/props-docs.mjs --quiet    write, and print one line (npm run site-files)
//   node scripts/props-docs.mjs --json     print the report as JSON
//   node scripts/props-docs.mjs --todo zh  print the rows still missing a language, as JSON
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root = fileURLToPath(new URL('..', import.meta.url))
const args = process.argv.slice(2)
const CHECK = args.includes('--check')
const JSON_OUT = args.includes('--json')
const QUIET = args.includes('--quiet')
const TODO = args.includes('--todo') ? args[args.indexOf('--todo') + 1] : undefined
const OUT = join(root, 'generated/props')
const CJK_G = /[\u3400-\u9fff\uff00-\uffef]/g
/** Mostly Chinese (a quoted Chinese default in an English sentence does not count). */
const isChinese = (s) => (s.match(CJK_G)?.length ?? 0) * 2 > (s.match(/[A-Za-z]/g)?.length ?? 0)

const readJson = (file, fallback = {}) =>
  existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fallback
const library = readJson(join(root, 'i18n/props/library.json'))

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
const isAttribute = (sf) =>
  sf &&
  (sf.hasNoDefaultLib ||
    /[\\/]@types[\\/]react[\\/]|[\\/]typescript[\\/]lib[\\/]/.test(sf.fileName))
const packageOf = (sf) => sf.fileName.match(/node_modules[\\/]((?:@[^\\/]+[\\/])?[^\\/]+)/)?.[1]

const DEFAULT_WORD = /@default\b|\bdefaults?\b|默认/i
const oneLine = (s) => s.replace(/\s+/g, ' ').trim()
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)

/** Destructuring defaults of a component implementation: `{ name: initializer text }`. */
function defaultsOf(decl) {
  const out = {}
  const unwrap = (node) => {
    while (node && (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)))
      node = node.expression
    if (!node) return undefined
    if (ts.isFunctionExpression(node) || ts.isArrowFunction(node)) return node
    if (ts.isCallExpression(node)) {
      for (const a of node.arguments) {
        const f = unwrap(a)
        if (f) return f
      }
    }
    if (ts.isIdentifier(node)) {
      const d = checker.getSymbolAtLocation(node)?.declarations?.[0]
      if (d && d !== decl) return implOf(d)
    }
    return undefined
  }
  const implOf = (d) => {
    if (ts.isFunctionDeclaration(d)) return d
    if (ts.isVariableDeclaration(d)) return unwrap(d.initializer)
    return undefined
  }
  const fn = implOf(decl)
  if (!fn?.parameters?.length) return out
  const collect = (pattern) => {
    for (const el of pattern.elements) {
      if (el.dotDotDotToken || !el.initializer) continue
      out[(el.propertyName ?? el.name).getText().replace(/^['"]|['"]$/g, '')] =
        el.initializer.getText()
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

function typeText(t, decl) {
  return clip(
    oneLine(
      checker.typeToString(
        t,
        decl,
        ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias,
      ),
    )
      .replace(/ \| undefined$/, '')
      .replace(/^string \| number \| bigint \| boolean \| React\.ReactElement.*$/, 'ReactNode'),
    140,
  )
}

/** Literal options of a union type, for a select control. */
function optionsOf(t) {
  if (!t.isUnion()) return undefined
  const opts = []
  for (const m of t.types) {
    if (m.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)) continue
    if (m.isStringLiteral() || m.isNumberLiteral()) opts.push(m.value)
    else return undefined
  }
  return opts.length ? opts : undefined
}

function controlOf(t, options) {
  if (options) return { type: options.length <= 4 ? 'inline-radio' : 'select' }
  const base = checker.getNonNullableType(t)
  if (
    base.flags & ts.TypeFlags.BooleanLike ||
    (base.isUnion() && base.types.every((x) => x.flags & ts.TypeFlags.BooleanLiteral))
  )
    return { type: 'boolean' }
  if (base.flags & ts.TypeFlags.String) return { type: 'text' }
  if (base.flags & ts.TypeFlags.Number) return { type: 'number' }
  return undefined
}

/** The props of one component export, or null when it is not a component. */
function propsOf(sym, decl, keep = new Set()) {
  const type = checker.getTypeOfSymbolAtLocation(sym, decl)
  const param = type.getCallSignatures()[0]?.getParameters()[0]
  if (!param) return null
  const propsType = checker.getTypeOfSymbolAtLocation(param, decl)
  if (!(propsType.flags & ts.TypeFlags.Object) && !propsType.isUnionOrIntersection()) return null
  const members = propsType.isUnion() ? propsType.types : [propsType]
  const rows = new Map()
  for (const member of members) {
    for (const p of checker.getPropertiesOfType(member)) {
      const name = p.getName()
      if (name.startsWith('__') || name === 'key' || name === 'ref') continue
      const decls = p.declarations ?? []
      const dom = decls.length > 0 && decls.every((d) => isAttribute(d.getSourceFile()))
      if (!decls.length || (dom && !keep.has(name))) continue
      const own = decls.filter((d) => inRepo(d.getSourceFile()))
      const d0 = own[0] ?? decls[0]
      const sf = d0.getSourceFile()
      const t = checker.getTypeOfSymbolAtLocation(p, d0)
      const doc = oneLine(ts.displayPartsToString(p.getDocumentationComment(checker)))
      const tags = p.getJsDocTags(checker)
      const defTag = tags.find((x) => x.name === 'default')
      const prev = rows.get(name)
      const options = optionsOf(t)
      const row = prev ?? {
        name,
        origin: own.length ? 'own' : dom ? 'dom' : 'library',
        from: own.length
          ? `${relative(root, sf.fileName)}:${sf.getLineAndCharacterOfPosition(d0.getStart()).line + 1}`
          : `${packageOf(sf) ?? relative(root, sf.fileName)}`,
        iface:
          ts.isInterfaceDeclaration(d0.parent) || ts.isTypeLiteralNode(d0.parent)
            ? d0.parent.name?.getText()
            : undefined,
        required: !(p.flags & ts.SymbolFlags.Optional),
        type: typeText(t, d0),
        options,
        control: controlOf(t, options),
        docs: [],
        documented: true,
        defaultTag: defTag ? oneLine(ts.displayPartsToString(defTag.text ?? [])) : undefined,
      }
      if (prev && prev.type !== typeText(t, d0)) {
        row.type = `${prev.type} | ${typeText(t, d0)}`
        row.options = undefined
        row.control = undefined
      }
      if (own.length && !doc) row.documented = false
      if (doc && !row.docs.includes(doc)) row.docs.push(doc)
      if (!row.defaultTag && defTag)
        row.defaultTag = oneLine(ts.displayPartsToString(defTag.text ?? []))
      rows.set(name, row)
    }
  }
  return [...rows.values()]
}

const problems = []
const todo = []
let totals = { rows: 0, own: 0, library: 0, dom: 0, missingEn: 0, missingZh: 0 }
mkdirSync(OUT, { recursive: true })

for (const folder of folders) {
  const zhFile = readJson(join(root, 'i18n/props/zh', `${folder}.json`))
  const enFile = readJson(join(root, 'i18n/props/en', `${folder}.json`))
  const pick = (file, exp, prop) => file[exp]?.[prop] ?? file['*']?.[prop]
  const fromLibrary = (row, lang) =>
    (row.origin === 'dom' && library[`dom.${row.name}`]?.[lang]) ||
    (row.iface && library[`${row.iface}.${row.name}`]?.[lang]) ||
    library[row.name]?.[lang]
  const file = program.getSourceFile(join(root, 'src/components', folder, 'index.ts'))
  const mod = checker.getSymbolAtLocation(file)
  const stories = join(root, 'src/components', folder, `${folder}.stories.tsx`)
  if (!existsSync(stories)) problems.push(`${folder}: no docs page (${relative(root, stories)})`)
  const out = { folder, exports: [] }
  // HTML attributes the docs page edits live (the story's argTypes and args) get a row too.
  const storySrc = existsSync(stories) ? readFileSync(stories, 'utf8') : ''
  const metaComponent = storySrc.match(/\bcomponent:\s*(\w+)/)?.[1]
  const storyArgs = new Set()
  for (const key of ['argTypes', 'args']) {
    const at = storySrc.search(new RegExp(`\\n  ${key}: \\{`))
    if (at < 0) continue
    let depth = 0
    let i = storySrc.indexOf('{', at)
    const start = i
    for (; i < storySrc.length; i++) {
      if (storySrc[i] === '{') depth++
      else if (storySrc[i] === '}' && --depth === 0) break
    }
    for (const m of storySrc.slice(start + 1, i).matchAll(/^ {4}'?([\w-]+)'?:/gm))
      storyArgs.add(m[1])
  }
  const exportNames = checker.getExportsOfModule(mod).map((e) => e.getName())
  const mainExport = exportNames.includes(metaComponent)
    ? metaComponent
    : exportNames.includes(folder)
      ? folder
      : exportNames[0]
  out.main = mainExport
  for (const exp of checker.getExportsOfModule(mod)) {
    if (!/^[A-Z]/.test(exp.getName())) continue
    const real = exp.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exp) : exp
    if (!(real.flags & ts.SymbolFlags.Value)) continue
    const decl = real.declarations?.[0]
    if (!decl) continue
    const props = propsOf(real, decl, exp.getName() === mainExport ? storyArgs : undefined)
    if (!props) continue
    const defaults = defaultsOf(decl)
    const rows = []
    for (const p of props) {
      const name = exp.getName()
      const jsdoc = p.docs.join(' ')
      const enJsdoc = jsdoc && !isChinese(jsdoc) ? jsdoc : undefined
      const en = pick(enFile, name, p.name) ?? (p.origin === 'own' ? enJsdoc : fromLibrary(p, 'en'))
      const zh =
        pick(zhFile, name, p.name) ?? (p.origin === 'own' ? undefined : fromLibrary(p, 'zh'))
      const def = p.defaultTag ?? defaults[p.name]
      const where = `${folder} › ${name} › ${p.name}`
      if (p.origin === 'own' && !p.documented)
        problems.push(`${where}: no JSDoc description (${p.from})`)
      if (
        p.origin === 'own' &&
        p.documented &&
        enJsdoc === undefined &&
        !pick(enFile, name, p.name)
      )
        problems.push(
          `${where}: the JSDoc is not English; move it to i18n/props/zh and write English (${p.from})`,
        )
      if (
        p.origin === 'own' &&
        defaults[p.name] !== undefined &&
        !DEFAULT_WORD.test(jsdoc + (p.defaultTag ? ' @default' : ''))
      )
        problems.push(`${where}: default ${defaults[p.name]} not in its JSDoc (${p.from})`)
      if (!en) {
        totals.missingEn++
        if (p.origin !== 'own')
          problems.push(
            `${where}: no English description (${p.from}; i18n/props/library.json or en/${folder}.json)`,
          )
      }
      if (!zh) {
        totals.missingZh++
        problems.push(`${where}: no Chinese description (i18n/props/zh/${folder}.json)`)
      }
      if (TODO && !(TODO === 'zh' ? zh : en))
        todo.push({
          folder,
          export: name,
          prop: p.name,
          origin: p.origin,
          iface: p.iface,
          from: p.from,
          type: p.type,
          en,
        })
      totals.rows++
      totals[p.origin]++
      rows.push({
        name: p.name,
        origin: p.origin,
        from: p.origin === 'own' ? undefined : p.from,
        required: p.required,
        type: p.type,
        options: p.options,
        control: p.control,
        default: def,
        en: en ?? '',
        zh: zh ?? '',
      })
    }
    // Own props first (in source order), then the primitive's.
    const rank = { own: 0, library: 1, dom: 2 }
    rows.sort((a, b) => rank[a.origin] - rank[b.origin])
    out.exports.push({ name: exp.getName(), rows })
  }
  writeFileSync(join(OUT, `${folder}.json`), JSON.stringify(out, null, 1) + '\n')
}

// The rest of the docs text, in both languages: each component's description and accessibility
// notes, every story description (English in the story's JSDoc, Chinese in i18n/stories/zh.json)
// and the docs chrome (i18n/ui.json).
const descriptions = readJson(join(root, 'i18n/components.json'))
const a11y = readJson(join(root, 'i18n/a11y.json'))
const storiesZh = readJson(join(root, 'i18n/stories/zh.json'))
const ui = readJson(join(root, 'i18n/ui.json'))
let storyTexts = 0
for (const folder of folders) {
  for (const lang of ['en', 'zh']) {
    if (!descriptions[folder]?.[lang])
      problems.push(`${folder}: no ${lang} description (i18n/components.json)`)
    const notes = a11y[folder]?.[lang]
    if (!notes?.length) problems.push(`${folder}: no ${lang} accessibility notes (i18n/a11y.json)`)
  }
  if (a11y[folder] && a11y[folder].en?.length !== a11y[folder].zh?.length)
    problems.push(`${folder}: the en and zh accessibility notes differ in number (i18n/a11y.json)`)
  const dir = join(root, 'src/components', folder)
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.stories.tsx'))) {
    const base = f.replace(/\.stories\.tsx$/, '')
    const src = readFileSync(join(dir, f), 'utf8')
    for (const m of src.matchAll(/\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*export const (\w+)/g)) {
      storyTexts++
      const text = m[1].replace(/\n\s*\*\s?/g, ' ').trim()
      if (isChinese(text))
        problems.push(
          `${relative(root, join(dir, f))} › ${m[2]}: the story description is not English`,
        )
      if (!storiesZh[base]?.[m[2]])
        problems.push(
          `${relative(root, join(dir, f))} › ${m[2]}: no Chinese story description (i18n/stories/zh.json)`,
        )
    }
    if (base !== folder)
      for (const lang of ['en', 'zh'])
        if (!descriptions[base]?.[lang])
          problems.push(
            `${relative(root, join(dir, f))}: no ${lang} description (i18n/components.json › ${base})`,
          )
    if (/description:\s*\{\s*component:/.test(src))
      problems.push(
        `${relative(root, join(dir, f))}: move the component description to i18n/components.json`,
      )
  }
}
for (const [key, texts] of Object.entries(ui))
  for (const lang of ['en', 'zh'])
    if (!texts?.[lang]) problems.push(`i18n/ui.json › ${key}: no ${lang} text`)

// Guide pages: each has its English version.
for (const f of readdirSync(join(root, 'src/docs')).filter((f) => f.endsWith('.mdx'))) {
  const en = join(root, 'i18n/guides/en', f)
  if (!existsSync(en)) problems.push(`src/docs/${f}: no English version (i18n/guides/en/${f})`)
  else if (!readFileSync(join(root, 'src/docs', f), 'utf8').includes(`i18n/guides/en/${f}`))
    problems.push(`src/docs/${f}: does not render i18n/guides/en/${f} (wrap it in <Localized>)`)
}

if (TODO) {
  console.log(JSON.stringify(todo, null, 1))
  process.exit(0)
}
if (JSON_OUT) console.log(JSON.stringify({ totals, problems }, null, 2))
else if (QUIET)
  console.log(
    `generated/props: ${folders.length} folders, ${totals.rows} prop rows${problems.length ? ` (${problems.length} problems; npm run docs:check)` : ''}`,
  )
else {
  for (const p of problems) console.log(p)
  console.log(
    `\n${folders.length} folders, ${storyTexts} story descriptions, ${Object.keys(ui).length} docs texts, ${totals.rows} prop rows (${totals.own} declared in src/, ${totals.library} from the primitives, ${totals.dom} HTML attributes the page edits).`,
  )
  console.log(
    problems.length
      ? `✖ ${problems.length} problems: ${totals.missingEn} rows without English, ${totals.missingZh} without Chinese.`
      : '✔ Every prop row, description, story, accessibility note, docs text and guide has an English and a Chinese version, and every default is documented.',
  )
}
if (CHECK && problems.length) process.exit(1)
