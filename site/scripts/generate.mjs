// Writes the component pages of the docs site from the data the repository already keeps, so
// nothing is maintained twice:
//
//   cli/manifest.json          the component list, files, npm deps (install + manual tabs)
//   src/components/*/*.stories.tsx
//                              category (meta title), live examples and their code, story
//                              descriptions (English JSDoc)
//   i18n/components.json       one-line description, English and Chinese
//   i18n/stories/zh.json       Chinese story descriptions
//   i18n/a11y.json             accessibility notes, English and Chinese
//   generated/props/*.json     props tables (npm run docs:props in the repository)
//
// Output (gitignored): content/docs/components/<slug>.mdx + <slug>.zh.mdx + meta(.zh).json, and
// lib/generated/stories.tsx (one lazy loader per stories file, for the live previews).
//
//   node scripts/generate.mjs
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import * as prettier from 'prettier'
import { kebab, SITE } from '../../scripts/lib/names.mjs'
import { DEFAULT_DIR, npmDeps, resolveItems, transformFile } from '../../cli/lib/transform.mjs'
import { CONTROLLED } from './controlled.mjs'

const site = fileURLToPath(new URL('..', import.meta.url))
const root = join(site, '..')
const readJson = (p, fallback = {}) =>
  existsSync(join(root, p)) ? JSON.parse(readFileSync(join(root, p), 'utf8')) : fallback

const manifest = readJson('cli/manifest.json')
const descriptions = readJson('i18n/components.json')
const a11y = readJson('i18n/a11y.json')
const storiesZh = readJson('i18n/stories/zh.json')
const titlesZh = readJson('i18n/stories/titles.zh.json')
const prettierConfig = (await prettier.resolveConfig(join(root, 'package.json'))) ?? {}

const CATEGORY_ZH = {
  Controls: '控件',
  Forms: '表单',
  Navigation: '导航',
  Overlays: '浮层',
  Content: '内容',
  Layout: '布局',
  Status: '状态',
  Material: '材质',
}
const T = {
  en: {
    installation: 'Installation',
    usage: 'Usage',
    examples: 'Examples',
    api: 'API Reference',
    a11y: 'Accessibility',
    firstTime: '# first time only: core files and the one stylesheet',
    entry: '// once, at your app entry',
    npmIntro: 'Install the package:',
    shadcnIntro:
      'If your project already uses shadcn (Tailwind v4, shadcn CLI 4.7+), our registry is compatible with its CLI. The first component also brings the shared core (glass engine, theme and the one stylesheet, `styles/liquid-glass.css`).',
    cliIntro:
      'To copy the source instead of installing the package, the CLI that ships with it copies the components into your project.',
    manualDeps: 'Install the dependencies:',
    manualCore:
      'Add the shared core once (glass engine, theme, helpers and the one stylesheet): run `init`, or copy the core files listed in [Installation](/docs/installation).',
    manualFiles: (dir) => `Copy these files into \`${dir}\`:`,
    alsoNeeds: (names) => `It also uses ${names}; add them the same way.`,
    noProps: 'No props of its own.',
    soon: (url) =>
      `Live previews and examples for this page are on the way. Until then, see this component in [Storybook](${url}).`,
    installImport: 'Then import it (and the stylesheet, once):',
    otherInstall: 'Other install methods',
    a11yToggle: (n) => `Keyboard, screen reader and focus notes (${n})`,
  },
  zh: {
    installation: '安装',
    usage: '用法',
    examples: '示例',
    api: 'API 参考',
    a11y: '无障碍',
    firstTime: '# 第一次：核心文件和唯一的样式文件',
    entry: '// 应用入口，只需一次',
    npmIntro: '安装 npm 包：',
    shadcnIntro:
      '如果你的项目已经在用 shadcn（Tailwind v4，shadcn CLI 4.7+），我们的 registry 兼容它的 CLI。第一个组件会带上共用的核心文件（玻璃引擎、主题和唯一的样式文件 `styles/liquid-glass.css`）。',
    cliIntro: '想复制源码而不是装包：随 npm 包发布的 CLI 把组件复制进你的项目。',
    manualDeps: '安装依赖：',
    manualCore:
      '先加一次共用的核心文件（玻璃引擎、主题、工具函数和唯一的样式文件）：运行 `init`，或按[安装](/docs/installation)里的清单复制核心文件。',
    manualFiles: (dir) => `把下面的文件复制到 \`${dir}\`：`,
    alsoNeeds: (names) => `它还用到 ${names}，用同样的方式添加。`,
    noProps: '没有自己的属性。',
    soon: (url) => `这一页的实时预览和示例还在制作中，先看 [Storybook](${url}) 里的这个组件。`,
    installImport: '然后引入组件（样式只需引入一次）：',
    otherInstall: '其他安装方式',
    a11yToggle: (n) => `键盘、读屏和焦点说明（${n} 条）`,
  },
}

/**
 * The first sentence of a description (outside inline code), and the rest. The page opens with
 * the first one; the rest is written under Usage.
 */
function firstSentence(text) {
  let code = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '`') code = !code
    if (code) continue
    const end =
      '。！？'.includes(ch) ||
      (ch === '.' &&
        /\s/.test(text[i + 1] ?? '') &&
        !/\b(e\.g|i\.e|etc|vs)$/i.test(text.slice(0, i)))
    if (end && text.slice(i + 1).trim()) return [text.slice(0, i + 1), text.slice(i + 1).trim()]
  }
  return [text, '']
}

// ---------------------------------------------------------------------------------------------
// Stories

/** Plain values from an object literal (strings, numbers, booleans, arrays, nested objects). */
function literal(node) {
  if (!node) return undefined
  while (
    ts.isSatisfiesExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isParenthesizedExpression(node)
  )
    node = node.expression
  if (ts.isStringLiteralLike(node)) return node.text
  if (ts.isNumericLiteral(node)) return Number(node.text)
  if (ts.isPrefixUnaryExpression(node) && ts.isNumericLiteral(node.operand))
    return node.operator === ts.SyntaxKind.MinusToken
      ? -Number(node.operand.text)
      : Number(node.operand.text)
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal)
  if (ts.isObjectLiteralExpression(node)) {
    const out = {}
    for (const p of node.properties)
      if (ts.isPropertyAssignment(p))
        out[p.name.getText().replace(/^['"]|['"]$/g, '')] = literal(p.initializer)
    return out
  }
  const expr = { __expr: node.getText() }
  Object.defineProperty(expr, 'node', { value: node })
  return expr
}
const unwrap = (n) => {
  while (
    n &&
    (ts.isSatisfiesExpression(n) || ts.isAsExpression(n) || ts.isParenthesizedExpression(n))
  )
    n = n.expression
  return n
}
const propOf = (obj, name) =>
  obj && ts.isObjectLiteralExpression(obj)
    ? obj.properties.find(
        (p) =>
          (ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p)) && p.name.getText() === name,
      )
    : undefined
const jsdoc = (node) =>
  (ts.getJSDocCommentsAndTags(node) ?? [])
    .map((d) =>
      typeof d.comment === 'string' ? d.comment : (d.comment ?? []).map((c) => c.text).join(''),
    )
    .join('\n')
    .trim()

function parseStories(file) {
  const text = readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const imports = new Map() // local name -> { module, type }
  const locals = new Map() // top-level helper name -> statement
  let meta
  const stories = []
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st)) {
      const module = st.moduleSpecifier.text
      const clause = st.importClause
      if (!clause) continue
      if (clause.name)
        imports.set(clause.name.text, { module, type: clause.isTypeOnly, default: true })
      if (clause.namedBindings && ts.isNamedImports(clause.namedBindings))
        for (const el of clause.namedBindings.elements)
          imports.set(el.name.text, {
            module,
            type: clause.isTypeOnly || el.isTypeOnly,
            imported: el.propertyName?.text ?? el.name.text,
          })
      continue
    }
    const exported = st.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    if (ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations) {
        const name = d.name.getText()
        if (name === 'meta') meta = unwrap(d.initializer)
        else if (exported) {
          const obj = unwrap(d.initializer)
          const p = (k) => propOf(obj, k)
          const params = literal(p('parameters')?.initializer) ?? {}
          stories.push({
            exportName: name,
            title: literal(p('name')?.initializer) ?? name.replace(/([a-z0-9])([A-Z])/g, '$1 $2'),
            args: literal(p('args')?.initializer) ?? {},
            render: p('render'),
            tags: literal(p('tags')?.initializer) ?? [],
            inline: params?.docs?.story?.inline !== false,
            frameHeight: Number(params?.docs?.story?.iframeHeight) || undefined,
            description: jsdoc(st),
          })
        } else locals.set(name, st)
      }
    } else if ((ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st)) && st.name) {
      locals.set(st.name.text, st)
    } else if (
      (ts.isTypeAliasDeclaration(st) || ts.isInterfaceDeclaration(st)) &&
      st.name.text !== 'Story'
    ) {
      locals.set(st.name.text, st)
    }
  }
  const metaInfo = {
    title: literal(propOf(meta, 'title')?.initializer),
    component: propOf(meta, 'component')?.initializer?.getText(),
    args: literal(propOf(meta, 'args')?.initializer) ?? {},
    tags: literal(propOf(meta, 'tags')?.initializer) ?? [],
  }
  return { file, sf, text, imports, locals, meta: metaInfo, stories }
}

function jsxAttrs(args) {
  const attrs = []
  for (const [k, v] of Object.entries(args)) {
    if (k === 'children' || v === undefined) continue
    if (v && typeof v === 'object' && '__expr' in v) attrs.push(`${k}={${v.__expr}}`)
    else if (typeof v === 'string') attrs.push(`${k}=${JSON.stringify(v)}`)
    else if (v === true) attrs.push(k)
    else attrs.push(`${k}={${JSON.stringify(v)}}`)
  }
  return attrs.join(' ')
}
function jsxOf(component, args) {
  const attrs = jsxAttrs(args)
  const open = attrs ? `${component} ${attrs}` : component
  const ch = args.children
  if (ch === undefined) return `<${open} />`
  const inner = typeof ch === 'string' ? ch : `{${ch?.__expr ?? JSON.stringify(ch)}}`
  return `<${open}>${inner}</${open.split(' ')[0]}>`
}

/** Story-only helper modules (src/stories/*): their declarations are copied into examples. */
const helperModules = new Map()
function helperModule(fromFile, spec) {
  const base = join(dirname(fromFile), spec)
  const file = ['.tsx', '.ts', '/index.tsx', '/index.ts'].map((x) => base + x).find(existsSync)
  if (!file) throw new Error(`can't resolve ${spec} from ${fromFile}`)
  if (!helperModules.has(file)) {
    const sf = ts.createSourceFile(
      file,
      readFileSync(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    )
    const decls = new Map()
    for (const st of sf.statements) {
      const text = st.getText().replace(/^export\s+(default\s+)?/, '')
      if (ts.isVariableStatement(st))
        for (const d of st.declarationList.declarations) decls.set(d.name.getText(), { st, text })
      else if (
        (ts.isFunctionDeclaration(st) ||
          ts.isClassDeclaration(st) ||
          ts.isTypeAliasDeclaration(st) ||
          ts.isInterfaceDeclaration(st)) &&
        st.name
      )
        decls.set(st.name.text, { st, text })
    }
    helperModules.set(file, decls)
  }
  return helperModules.get(file)
}
const isHelperModule = (spec) => spec.startsWith('.') && /(^|\/)stories\//.test(spec)

const DEMO_RULES = [
  ...readFileSync(join(root, '.storybook/preview.css'), 'utf8').matchAll(/([^{}]+)\{([^{}]*)\}/g),
]
  .map(([, sel, decls]) => {
    const selector = sel.replace(/\/\*[\s\S]*?\*\//g, '').trim()
    const classes = selector.match(/\blg-[\w-]*demo[\w-]*/g) ?? []
    const body = decls
      .trim()
      .split('\n')
      .map((l) => `  ${l.trim()}`)
      .join('\n')
    return { classes, text: `${selector} {\n${body}\n}` }
  })
  .filter((r) => r.classes.length)

/** JS source for an args object (expressions kept as written). */
function objectSource(args) {
  const val = (v) =>
    v && typeof v === 'object' && '__expr' in v
      ? v.__expr
      : Array.isArray(v)
        ? `[${v.map(val).join(', ')}]`
        : v && typeof v === 'object'
          ? objectSource(v)
          : JSON.stringify(v)
  return `{ ${Object.entries(args)
    .map(([k, v]) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${val(v)}`)
    .join(', ')} }`
}
/** Expression nodes inside args, so the helpers they use come along. */
function argNodes(v, out = []) {
  if (v && typeof v === 'object') {
    if ('__expr' in v) out.push(v.node)
    else for (const x of Object.values(v)) argNodes(x, out)
  }
  return out
}

/** `{...args}` spreads become attributes, minus any the element sets itself. */
function spreadArgs(fnNode, argsParam, args) {
  const edits = []
  const visit = (n) => {
    if (ts.isJsxAttributes(n)) {
      const own = new Set(n.properties.filter(ts.isJsxAttribute).map((a) => a.name.getText()))
      for (const a of n.properties)
        if (ts.isJsxSpreadAttribute(a) && a.expression.getText() === argsParam) {
          const rest = Object.fromEntries(Object.entries(args).filter(([k]) => !own.has(k)))
          edits.push([a.getStart(), a.getEnd(), jsxAttrs(rest)])
        }
    }
    ts.forEachChild(n, visit)
  }
  visit(fnNode)
  return edits
}

/** Identifiers a node uses (JSX tags included). */
function usedNames(node, out = new Set()) {
  const visit = (n) => {
    if (ts.isIdentifier(n)) {
      const p = n.parent
      const isKey =
        p &&
        ((ts.isJsxAttribute(p) && p.name === n) ||
          (ts.isPropertyAccessExpression(p) && p.name === n) ||
          (ts.isPropertyAssignment(p) && p.name === n))
      if (!isKey) out.add(n.text)
    }
    ts.forEachChild(n, visit)
  }
  visit(node)
  return out
}

/** A copy-ready example file for one story: imports, the helpers it uses, the component. */
async function storyCode(parsed, story) {
  const args = { ...parsed.meta.args, ...story.args }
  const fnName = `${story.exportName}Demo`
  let body
  let jsxOnly
  let nodes = []
  const render = story.render
  if (render) {
    const fn = ts.isPropertyAssignment(render) ? unwrap(render.initializer) : render
    nodes.push(fn)
    const argsParam = fn.parameters?.[0]?.name?.getText()
    let b = fn.body
    if (b && !ts.isBlock(b)) {
      const node = unwrap(b)
      let jsx = node.getText()
      if (argsParam) {
        const start = node.getStart()
        for (const [from, to, text] of spreadArgs(node, argsParam, args).reverse())
          jsx = jsx.slice(0, from - start) + text + jsx.slice(to - start)
        nodes.push(...argNodes(args))
      }
      jsxOnly = jsx
      body = `return (\n${jsx}\n)`
    } else if (b) {
      let stmts = [...b.statements]
      // `function Demo() {…}; return <Demo />` — the inner component is the example itself
      // (a component declared during render would remount on every render).
      const last = stmts.at(-1)
      const ret = last && ts.isReturnStatement(last) && last.expression && unwrap(last.expression)
      const tag = ret && ts.isJsxSelfClosingElement(ret) && !ret.attributes.properties.length
      const inner =
        tag &&
        stmts.find(
          (st) =>
            ts.isFunctionDeclaration(st) &&
            st.name?.text === ret.tagName.getText() &&
            !st.parameters.length,
        )
      if (inner) {
        for (const st of stmts)
          if (st !== inner && st !== last) {
            if (ts.isVariableStatement(st))
              for (const d of st.declarationList.declarations)
                parsed.locals.set(d.name.getText(), st)
            else if (st.name) parsed.locals.set(st.name.text, st)
          }
        stmts = [...inner.body.statements]
      }
      body = stmts.map((s) => s.getText()).join('\n')
      if (argsParam) {
        body = `const ${argsParam} = ${objectSource(args)}\n${body}`
        nodes.push(...argNodes(args))
      }
    }
  } else {
    jsxOnly = jsxOf(parsed.meta.component, args)
    body = `return ${jsxOnly}`
    nodes.push(...argNodes(args))
  }
  // Helpers declared in the stories file, in source order, with what they use in turn.
  const names = usedNames(ts.factory.createIdentifier('x'))
  for (const n of nodes) usedNames(n, names)
  if (!render) names.add(parsed.meta.component)
  const helperNames = new Set()
  let grew = true
  while (grew) {
    grew = false
    for (const [name, st] of parsed.locals)
      if (names.has(name) && !helperNames.has(name)) {
        helperNames.add(name)
        usedNames(st, names)
        grew = true
      }
  }
  const helpers = [...parsed.locals]
    .filter(([n]) => helperNames.has(n))
    .map(([, st]) => st.getText())
  // Names from story-only helper modules: copy their declarations (and what those use) in.
  const fromHelpers = []
  const seen = new Set()
  const pull = (name, spec) => {
    const decls = helperModule(parsed.file, spec)
    const d = decls.get(name)
    if (!d || seen.has(d.st)) return
    seen.add(d.st)
    for (const used of usedNames(d.st)) if (used !== name && decls.has(used)) pull(used, spec)
    fromHelpers.push(d.text)
  }
  for (const name of names) {
    const imp = parsed.imports.get(name)
    if (imp && isHelperModule(imp.module)) pull(imp.imported ?? name, imp.module)
  }
  helpers.unshift(...fromHelpers)
  // Imports: the library's own modules become the package; others stay as they are.
  const lib = new Set()
  const libTypes = new Set()
  const others = new Map()
  for (const name of names) {
    const imp = parsed.imports.get(name)
    if (
      !imp ||
      imp.module.startsWith('@storybook') ||
      imp.module.startsWith('storybook') ||
      isHelperModule(imp.module)
    )
      continue
    if (imp.module.startsWith('.')) (imp.type ? libTypes : lib).add(imp.imported ?? name)
    else {
      const list = others.get(imp.module) ?? []
      const spec = imp.imported === name ? name : `${imp.imported} as ${name}`
      list.push(imp.default ? { def: name } : imp.type ? `type ${spec}` : spec)
      others.set(imp.module, list)
    }
  }
  // `React.ReactNode` and friends become named type imports, so no global React is assumed.
  const reactTypes = new Set()
  const deReact = (text) => text.replace(/\bReact\.([A-Z]\w*)/g, (_, t) => (reactTypes.add(t), t))
  for (let i = 0; i < helpers.length; i++) helpers[i] = deReact(helpers[i])
  body = deReact(body)
  if (reactTypes.size) {
    const list = others.get('react') ?? []
    for (const t of reactTypes) if (!list.includes(`type ${t}`)) list.push(`type ${t}`)
    others.set('react', list)
  }
  const lines = []
  for (const [mod, list] of others) {
    const def = list.find((x) => typeof x === 'object')
    let named = list.filter((x) => typeof x === 'string')
    const typeOnly = !def && named.every((x) => x.startsWith('type '))
    if (typeOnly) named = named.map((x) => x.slice(5))
    lines.push(
      `import ${typeOnly ? 'type ' : ''}${[def?.def, named.length ? `{ ${named.join(', ')} }` : ''].filter(Boolean).join(', ')} from '${mod}'`,
    )
  }
  if (lib.size) lines.push(`import { ${[...lib].sort().join(', ')} } from 'liquid-glass-elements'`)
  if (libTypes.size)
    lines.push(`import type { ${[...libTypes].sort().join(', ')} } from 'liquid-glass-elements'`)
  const source = `${lines.join('\n')}\n\n${helpers.join('\n\n')}${helpers.length ? '\n\n' : ''}export function ${fnName}() {\n${body}\n}\n`
  let code = source
  try {
    code = await prettier.format(code, {
      ...prettierConfig,
      parser: 'typescript',
      printWidth: 88,
    })
  } catch {
    /* show it unformatted */
  }
  // EXAMPLES_OUT=dir writes every example as a file, so they can be typechecked on their own.
  if (process.env.EXAMPLES_OUT) {
    mkdirSync(process.env.EXAMPLES_OUT, { recursive: true })
    writeFileSync(
      join(
        process.env.EXAMPLES_OUT,
        `${basename(parsed.file, '.stories.tsx')}.${story.exportName}.tsx`,
      ),
      code,
    )
  }
  let usage
  if (jsxOnly) {
    try {
      usage = (
        await prettier.format(`<>${jsxOnly}</>`, {
          ...prettierConfig,
          parser: 'typescript',
          printWidth: 88,
        })
      )
        .trim()
        .replace(/^;?<>\s*/, '')
        .replace(/\s*<\/>;?$/, '')
        .replace(/^ {2}/gm, '')
    } catch {
      usage = jsxOnly
    }
  }
  // Story-only classes (.storybook/preview.css) the example uses ship as a demo.css next to it.
  const used = new Set(code.match(/\blg-[\w-]*demo[\w-]*/g) ?? [])
  const css = DEMO_RULES.filter((r) => r.classes.some((c) => used.has(c)))
    .map((r) => r.text)
    .join('\n\n')
  return { code: code.trim(), usage, css }
}

/** A case-insensitive A–Z compare that gives the same order on every page and language. */
const byName = (a, b) =>
  a.localeCompare(b, 'en', { sensitivity: 'base' }) || a.localeCompare(b, 'en')

function orderExports(folder, exports, parsedFiles) {
  const stories = parsedFiles.map((p) => p.text.slice(p.text.indexOf('export default'))).join('\n')
  const firstUse = (name) => {
    const m = new RegExp(`<${name}[\\s/>]`).exec(stories)
    return m ? m.index : Infinity
  }
  const indexOrder = exports.map((e) => e.name)
  return [...exports].sort((a, b) => {
    if (a.name === folder) return -1
    if (b.name === folder) return 1
    return (
      firstUse(a.name) - firstUse(b.name) || indexOrder.indexOf(a.name) - indexOrder.indexOf(b.name)
    )
  })
}

// ---------------------------------------------------------------------------------------------
// MDX helpers

/** Escape text for MDX outside code spans: braces and angle brackets. */
function mdx(text = '') {
  return text
    .split(/(`[^`]*`)/)
    .map((part, i) => (i % 2 ? part : part.replace(/[{}<>]/g, (c) => `\\${c}`)))
    .join('')
}
const fence = (lang, code, title) =>
  `\`\`\`\`${lang}${title ? ` title="${title}"` : ''}\n${code}\n\`\`\`\``
const attr = (s) => JSON.stringify(s)

// ---------------------------------------------------------------------------------------------
// Pages

const componentItems = Object.values(manifest.items).filter((i) => i.kind === 'component')
const known = new Set(Object.values(manifest.items).flatMap((i) => i.files.map((f) => f.path)))
const outDir = join(site, 'content/docs/components')
rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })
mkdirSync(join(site, 'lib/generated'), { recursive: true })

const loaders = new Map()
const frames = []
const missingTitles = []
const pages = []

for (const item of componentItems) {
  const folder = item.name
  const dir = join(root, 'src/components', folder)
  const storyFiles = existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith('.stories.tsx'))
        .sort((a, b) =>
          a === `${folder}.stories.tsx`
            ? -1
            : b === `${folder}.stories.tsx`
              ? 1
              : a.localeCompare(b),
        )
    : []
  const parsedFiles = storyFiles.map((f) => parseStories(join(dir, f)))
  const main = parsedFiles[0]
  const category = main?.meta.title?.split('/')[0] ?? 'Components'
  const slug = kebab(folder)
  const full = parsedFiles.some((p) => p.stories.length)
  const storybookUrl = main?.meta.title
    ? `${SITE}/storybook/?path=/docs/${main.meta.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}--docs`
    : `${SITE}/storybook/`

  // Examples: every story a docs page would show inline.
  const examples = []
  if (full)
    for (const parsed of parsedFiles) {
      const key = `${folder}/${basename(parsed.file, '.stories.tsx')}`
      for (const story of parsed.stories) {
        if (story.tags.includes('!autodocs') || story.tags.includes('!dev')) continue
        // A story that opens itself runs in a frame of its own.
        const frame = story.inline ? undefined : Math.max(story.frameHeight ?? 420, 320)
        if (frame) frames.push({ file: key, story: story.exportName })
        loaders.set(key, relative(join(site, 'lib/generated'), parsed.file).replace(/\.tsx$/, ''))
        const { code, usage, css } = await storyCode(parsed, story)
        examples.push({
          key,
          css,
          story,
          frame,
          titleZh:
            titlesZh[basename(parsed.file, '.stories.tsx')]?.[story.exportName] ??
            titlesZh['*']?.[story.exportName] ??
            (missingTitles.push(`${basename(parsed.file)} › ${story.exportName}`), undefined),
          code,
          usage,
          zh: storiesZh[basename(parsed.file, '.stories.tsx')]?.[story.exportName],
        })
      }
    }

  const propsFile = join(root, 'generated/props', `${folder}.json`)
  const props = existsSync(propsFile)
    ? JSON.parse(readFileSync(propsFile, 'utf8'))
    : { exports: [] }
  // API order: the main export, then the parts in the order the stories compose them
  // (Dialog → DialogTrigger → DialogContent → DialogHeader → DialogTitle …), then the rest in
  // index.ts order.
  props.exports = orderExports(folder, props.exports, parsedFiles)
  const exportNames = props.exports.map((e) => e.name)

  // Install: the registry slug, the CLI name, npm deps and the files to copy by hand.
  const { items } = resolveItems(manifest, [folder])
  const own = items.filter((i) => i.name === folder)
  const deps = items.filter((i) => i.name !== folder && i.name !== 'core' && i.kind === 'component')
  const npm = Object.entries(npmDeps(items)).map(([n, v]) => `${n}@${v}`)
  const files = own.flatMap((i) => i.files)

  for (const lang of ['en', 'zh']) {
    const t = T[lang]
    // The first paragraph is the page description; anything after it (DatePicker's time zones,
    // for example) is written out under Usage.
    const [lead = '', ...more] = (descriptions[folder]?.[lang] ?? '').trim().split(/\n\s*\n/)
    const [desc, rest] = firstSentence(lead.replace(/\s*\n\s*/g, ' '))
    if (rest) more.unshift(rest)
    const out = []
    out.push('---', `title: ${folder}`, `description: ${attr(desc)}`, '---', '')
    out.push(
      `<ComponentCategory label=${attr(lang === 'zh' ? (CATEGORY_ZH[category] ?? category) : category)} />`,
      '',
    )
    const preview = (e) => [
      `<ComponentPreview file=${attr(e.key)} story=${attr(e.story.exportName)} lang=${attr(lang)}${e.frame ? ` frame={${e.frame}}` : ''}>`,
      '',
      fence('tsx', e.code, e.css ? 'example.tsx' : undefined),
      ...(e.css ? ['', fence('css', e.css, 'demo.css')] : []),
      '',
      '</ComponentPreview>',
      '',
    ]
    // The simplest example first, then the others.
    if (full && examples[0]) out.push(...preview(examples[0]))
    else if (!full) out.push(`<Callout>${t.soon(storybookUrl)}</Callout>`, '')
    if (examples.length > 1) {
      out.push(`## ${t.examples}`, '')
      for (const e of examples.slice(1)) {
        const text = lang === 'zh' ? (e.zh ?? e.story.description) : e.story.description
        out.push(`### ${lang === 'zh' ? (e.titleZh ?? e.story.title) : e.story.title}`, '')
        if (text) out.push(mdx(text), '')
        out.push(...preview(e))
      }
    }
    // Installation: the npm package, with the other ways folded away.
    const importNames = exportNames.length ? exportNames : [folder]
    const imp = `import { ${importNames.join(', ')} } from 'liquid-glass-elements'`
    out.push(
      `## ${t.installation}`,
      '',
      t.npmIntro,
      '',
      fence('bash', 'npm install liquid-glass-elements'),
      '',
      t.installImport,
      '',
      fence(
        'tsx',
        `import 'liquid-glass-elements/styles.css' ${t.entry}\n${
          imp.length > 88
            ? `import {\n${importNames.map((n) => `  ${n},`).join('\n')}\n} from 'liquid-glass-elements'`
            : imp
        }`,
      ),
      '',
    )
    const tabs = ['CLI', 'shadcn', lang === 'zh' ? '手动' : 'Manual']
    out.push(
      '<Accordions type="single">',
      `<Accordion title=${attr(t.otherInstall)} id="other-install-methods">`,
      '',
      `<Tabs groupId="install-method" persist items={${JSON.stringify(tabs)}}>`,
      '',
      `<Tab value="CLI">`,
      '',
      t.cliIntro,
      '',
      fence(
        'bash',
        `npx liquid-glass-elements@latest init --css src/index.css   ${t.firstTime}\nnpx liquid-glass-elements@latest add ${slug}`,
      ),
      '',
      '</Tab>',
      '',
      `<Tab value="shadcn">`,
      '',
      t.shadcnIntro,
      '',
      fence('bash', `npx shadcn@latest add ${SITE}/r/${slug}.json`),
      '',
      '</Tab>',
      '',
      `<Tab value=${attr(tabs[2])}>`,
      '',
      '<Steps>',
      '<Step>',
      '',
      t.manualDeps,
      '',
      fence('bash', `npm install ${npm.join(' ')}`),
      '',
      '</Step>',
      '<Step>',
      '',
      t.manualCore,
      '',
      '</Step>',
      '<Step>',
      '',
    )
    out.push(t.manualFiles(DEFAULT_DIR), '')
    for (const f of files) {
      const code = transformFile(readFileSync(join(root, f.path), 'utf8'), f.path, known, {
        version: manifest.version,
      })
      out.push(
        `<CollapsibleCode lang=${attr(lang)}>`,
        '',
        fence(
          f.path.endsWith('.css') ? 'css' : f.path.endsWith('.tsx') ? 'tsx' : 'ts',
          code.trimEnd(),
          `${DEFAULT_DIR}/${f.target}`,
        ),
        '',
        '</CollapsibleCode>',
        '',
      )
    }
    if (deps.length)
      out.push(
        t.alsoNeeds(deps.map((d) => `[${d.name}](/docs/components/${kebab(d.name)})`).join(', ')),
        '',
      )
    out.push(
      '</Step>',
      '</Steps>',
      '',
      '</Tab>',
      '',
      '</Tabs>',
      '',
      '</Accordion>',
      '</Accordions>',
      '',
    )
    // Usage: how the parts fit, and anything the description says beyond its first sentence.
    // The usage snippet starts with the import line for the parts it uses, and components that
    // hold a value or an open state get a controlled example too (site/scripts/controlled.mjs).
    const usage = examples.find((e) => e.usage)?.usage
    const controlled = CONTROLLED[folder]
    if (usage || more.length || controlled) {
      out.push(`## ${t.usage}`, '')
      if (more.length) out.push(mdx(more.join('\n\n')), '')
      if (usage) {
        const used = importNames.filter((n) => new RegExp(`<${n}[\\s>/]`).test(usage))
        const line = used.length
          ? `import { ${used.join(', ')} } from 'liquid-glass-elements'\n\n`
          : ''
        out.push(fence('tsx', `${line}${usage}`), '')
      }
      if (controlled) {
        out.push(
          lang === 'zh' ? controlled.zh : controlled.en,
          '',
          fence('tsx', controlled.code),
          '',
        )
        if (process.env.EXAMPLES_OUT && lang === 'en')
          writeFileSync(
            join(process.env.EXAMPLES_OUT, `${folder}.Controlled.tsx`),
            `${controlled.code}\n`,
          )
      }
    }
    // API
    if (props.exports.length) {
      out.push(`## ${t.api}`, '')
      for (const e of props.exports) {
        out.push(`### ${e.name}`, '')
        out.push(
          e.rows.length
            ? `<PropsTable folder=${attr(folder)} name=${attr(e.name)} lang=${attr(lang)} />`
            : t.noProps,
          '',
        )
      }
    }
    // Accessibility, folded.
    const notes = a11y[folder]?.[lang]
    if (notes?.length) {
      out.push(
        `## ${t.a11y}`,
        '',
        '<Accordions type="single">',
        `<Accordion title=${attr(t.a11yToggle(notes.length))} id="accessibility-notes">`,
        '',
      )
      for (const n of notes) out.push(`- ${mdx(n)}`)
      out.push('', '</Accordion>', '</Accordions>', '')
    }
    writeFileSync(join(outDir, `${slug}${lang === 'en' ? '' : `.${lang}`}.mdx`), out.join('\n'))
  }
  pages.push({ folder, slug, category, full })
}

// Sidebar: one Components group, A–Z by name (case-insensitive), the same in both languages, as
// on ui.shadcn.com. The page tree also drives the previous / next links. The category stays on
// each page as a tag.
const sorted = [...pages].sort((a, b) => byName(a.folder, b.folder))
for (const lang of ['en', 'zh']) {
  writeFileSync(
    join(outDir, lang === 'en' ? 'meta.json' : `meta.${lang}.json`),
    JSON.stringify(
      {
        title: lang === 'zh' ? '组件' : 'Components',
        pages: [`---${lang === 'zh' ? '组件' : 'Components'}---`, ...sorted.map((p) => p.slug)],
      },
      null,
      2,
    ),
  )
}

// Guides: the Storybook guide pages (zh in src/docs, en in i18n/guides/en) as site pages.
const GUIDES = [
  ['ThemeAndGlass', 'theme'],
  ['Accessibility', 'accessibility'],
  ['BrowserSupport', 'browser-support'],
]
// Storybook doc ids the guides link to -> site pages.
const GUIDE_LINKS = {
  '开始使用-主题与玻璃模式': 'theme',
  '开始使用-在-next-js-中使用': 'installation#nextjs',
  '开始使用-无障碍': 'accessibility',
  '开始使用-浏览器支持': 'browser-support',
  '开始使用-手动安装（复制代码）': 'installation',
  '开始使用-介绍': '',
}
const GUIDE_TEXT = [
  [
    "this site's **Contrast**, **Motion** and **Glass** toolbar items",
    `the **Contrast**, **Motion** and **Glass** items in the [Storybook](${SITE}/storybook/) toolbar`,
  ],
  ['本站工具栏的', `[Storybook](${SITE}/storybook/) 工具栏的`],
]
async function guidePage(file, lang, { section = false } = {}) {
  const lines = readFileSync(file, 'utf8').split('\n')
  const stories = new Map() // namespace -> stories file
  let title
  let fenced = false
  const out = []
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced
    if (fenced || /^\s*(```|~~~)/.test(line)) {
      out.push(line)
      continue
    }
    const ns = line.match(/^import \* as (\w+) from '(.+)'$/)
    if (ns) {
      stories.set(ns[1], join(dirname(file), `${ns[2]}.tsx`))
      continue
    }
    if (/^import .* from '.*'$/.test(line)) continue
    if (/^<Meta\b.*\/>$|^<Localized\b.*>$|^<\/Localized>$/.test(line)) continue
    const h1 = line.match(/^# (.+)$/)
    if (h1 && !title) {
      title = h1[1].trim()
      continue
    }
    const canvas = line.match(/^<Canvas of=\{(\w+)\.(\w+)\} \/>$/)
    if (canvas) {
      const storiesFile = stories.get(canvas[1])
      const parsed = parseStories(storiesFile)
      const story = parsed.stories.find((st) => st.exportName === canvas[2])
      if (!story) throw new Error(`${file}: no story ${canvas[1]}.${canvas[2]}`)
      const key = `${basename(dirname(storiesFile)) === 'src' ? 'guides' : basename(dirname(storiesFile))}/${basename(storiesFile, '.stories.tsx')}`
      loaders.set(key, relative(join(site, 'lib/generated'), storiesFile).replace(/\.tsx$/, ''))
      const frame = story.inline ? undefined : Math.max(story.frameHeight ?? 420, 320)
      if (frame && !frames.some((f) => f.file === key && f.story === story.exportName))
        frames.push({ file: key, story: story.exportName })
      const { code: c, css } = await storyCode(parsed, story)
      out.push(
        `<ComponentPreview file=${attr(key)} story=${attr(story.exportName)} lang=${attr(lang)}${frame ? ` frame={${frame}}` : ''}>`,
        '',
        fence('tsx', c, css ? 'example.tsx' : undefined),
        ...(css ? ['', fence('css', css, 'demo.css')] : []),
        '',
        '</ComponentPreview>',
      )
      continue
    }
    let text = line.replace(/\(\?path=\/docs\/([^)]+?)--docs\)/g, (m, id) => {
      if (!(id in GUIDE_LINKS)) throw new Error(`${file}: no site page for ${m}`)
      return `(/docs/${GUIDE_LINKS[id]})`.replace(/\/\)$/, ')')
    })
    for (const [from, to] of GUIDE_TEXT) text = text.replace(from, to)
    out.push(text)
  }
  if (!title) throw new Error(`${file}: no title`)
  while (out[0] === '') out.shift()
  if (section) {
    // A section of another page: its headings go one level down.
    let inFence = false
    const body = out.map((l) => {
      if (/^\s*(```|~~~)/.test(l)) inFence = !inFence
      return !inFence && /^#{2,5} /.test(l) ? `#${l}` : l
    })
    return `{/* Written by site/scripts/generate.mjs from ${relative(root, file)}. Do not edit. */}\n\n${body.join('\n').trim()}\n`
  }
  return `---\ntitle: ${JSON.stringify(title)}\n---\n\n{/* Written by site/scripts/generate.mjs from ${relative(root, file)}. Do not edit. */}\n\n${out.join('\n').trim()}\n`
}
for (const [name, slug] of GUIDES) {
  writeFileSync(
    join(site, `content/docs/${slug}.mdx`),
    await guidePage(join(root, 'i18n/guides/en', `${name}.mdx`), 'en'),
  )
  writeFileSync(
    join(site, `content/docs/${slug}.zh.mdx`),
    await guidePage(join(root, 'src/docs', `${name}.mdx`), 'zh'),
  )
}

// The Next.js guide is a section of the Installation page (content/docs/installation*.mdx
// include it); its old URL redirects there (assemble.mjs writes <lang>/docs/nextjs/).
mkdirSync(join(site, 'content/partials'), { recursive: true })
for (const f of ['nextjs.mdx', 'nextjs.zh.mdx'])
  rmSync(join(site, 'content/docs', f), { force: true })
writeFileSync(
  join(site, 'content/partials/nextjs.mdx'),
  await guidePage(join(root, 'i18n/guides/en/NextJs.mdx'), 'en', { section: true }),
)
writeFileSync(
  join(site, 'content/partials/nextjs.zh.mdx'),
  await guidePage(join(root, 'src/docs/NextJs.mdx'), 'zh', { section: true }),
)

// One lazy loader per stories file; a preview loads only the file it shows.
const loaderLines = [...loaders].map(
  ([key, path]) =>
    `  ${JSON.stringify(key)}: () => import(${JSON.stringify(path.startsWith('.') ? path : `./${path}`)}),`,
)
writeFileSync(join(site, 'lib/generated/frames.json'), JSON.stringify(frames, null, 2))
writeFileSync(
  join(site, 'lib/generated/stories.ts'),
  `// Written by scripts/generate.mjs. Do not edit.\nexport const storyLoaders: Record<string, () => Promise<Record<string, unknown>>> = {\n${loaderLines.join('\n')}\n}\n`,
)
if (missingTitles.length) {
  console.error(
    `No Chinese example title (i18n/stories/titles.zh.json):\n  ${missingTitles.join('\n  ')}`,
  )
  process.exit(1)
}
console.log(
  `docs site: ${pages.length} component pages (${pages.filter((p) => p.full).length} with live examples), ${loaders.size} story files`,
)
