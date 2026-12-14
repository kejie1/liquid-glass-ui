// Writes llms.txt and llms-full.txt for the docs site (https://llmstxt.org), generated from the
// same sources the docs use, so they cannot drift:
//   - the component list, groups and descriptions: the stories files (see lib/component-info.mjs)
//   - import names and props (name, type, JSDoc): the TypeScript source, through the checker
//   - install commands: the CLI manifest and scripts/lib/names.mjs
//   - usage examples: the first story of each component
//   - background (glass primitives, performance modes, accessibility, theme): docs/reference.md
//
//   node scripts/llms.mjs [--out dir]      write dir/llms.txt and dir/llms-full.txt
//                                          (default generated/site, which Storybook serves at /)
//   node scripts/llms.mjs --check          write to a temp dir and sanity-check the output
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { componentInfo, summaryOf } from './lib/component-info.mjs'
import {
  CORE_ITEM,
  NAMESPACE,
  SITE,
  STORYBOOK,
  componentPage,
  guidePage,
  kebab,
} from './lib/names.mjs'
import { npmDeps, resolveItems } from '../cli/lib/transform.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const args = process.argv.slice(2)
const flag = (name) => {
  const i = args.indexOf(name)
  return i === -1 ? undefined : args[i + 1]
}
const CHECK = args.includes('--check')
const OUT = resolve(
  root,
  flag('--out') ?? (CHECK ? mkdtempSync(join(tmpdir(), 'lg-llms-')) : 'generated/site'),
)
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const manifest = JSON.parse(readFileSync(join(root, 'cli/manifest.json'), 'utf8'))
const NAME = pkg.name
const CLI = `npx ${NAME}@latest`
// Components have a page on the docs site; GlassSurface (part of the core) is in Storybook.
const docsUrl = (group, name) =>
  manifest.items[name]?.kind === 'component'
    ? componentPage(name)
    : `${STORYBOOK}/?path=/docs/${kebab(group ?? '')}-${name.toLowerCase()}--docs`

// ── components, from the manifest and the stories ───────────────────────────────────────────

const components = [
  { name: 'GlassSurface', core: true },
  ...Object.values(manifest.items)
    .filter((i) => i.kind === 'component')
    .map((i) => ({ name: i.name, core: false })),
].map((c) => ({ ...c, info: componentInfo(root, c.name) }))
components.sort(
  (a, b) => (a.info.group ?? '').localeCompare(b.info.group ?? '') || a.name.localeCompare(b.name),
)

// ── props, from the TypeScript source ───────────────────────────────────────────────────────

const configPath = join(root, 'tsconfig.json')
const parsed = ts.parseJsonConfigFileContent(
  ts.readConfigFile(configPath, ts.sys.readFile).config,
  ts.sys,
  root,
)
const entries = components.map((c) => join(root, 'src/components', c.name, 'index.ts'))
const program = ts.createProgram(entries, { ...parsed.options, noEmit: true })
const checker = program.getTypeChecker()
const inRepo = (sf) =>
  sf && !sf.isDeclarationFile && sf.fileName.startsWith(join(root, 'src') + '/')
// Props of the primitives a component re-exports (Radix and friends) are part of its API too;
// plain HTML and React attributes (from @types/react and lib.dom) are not listed.
const isAttribute = (sf) =>
  sf &&
  (sf.hasNoDefaultLib ||
    /[\\/]@types[\\/]react[\\/]|[\\/]typescript[\\/]lib[\\/]/.test(sf.fileName))

const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)
const oneLine = (s) => s.replace(/\s+/g, ' ').trim()

function propsOf(type, location) {
  const sigs = type.getCallSignatures()
  if (!sigs.length) return null
  const param = sigs[0].getParameters()[0]
  if (!param) return []
  const propsType = checker.getTypeOfSymbolAtLocation(param, location)
  const rows = []
  for (const p of checker.getPropertiesOfType(propsType)) {
    const decl = p.declarations?.[0]
    if (!decl || isAttribute(decl.getSourceFile())) continue
    const t = checker.getTypeOfSymbolAtLocation(p, decl)
    rows.push({
      name: p.getName(),
      optional: !!(p.flags & ts.SymbolFlags.Optional),
      type: clip(
        oneLine(
          checker.typeToString(
            t,
            decl,
            ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias,
          ),
        )
          .replace(/ \| undefined$/, '')
          .replace(/^string \| number \| bigint \| boolean \| React\.ReactElement.*$/, 'ReactNode'),
        160,
      ),
      own: inRepo(decl.getSourceFile()),
      doc: oneLine(ts.displayPartsToString(p.getDocumentationComment(checker))),
    })
  }
  return rows.sort((a, b) => Number(b.own) - Number(a.own))
}

function describeExports(c) {
  const file = program.getSourceFile(join(root, 'src/components', c.name, 'index.ts'))
  const mod = checker.getSymbolAtLocation(file)
  const values = []
  const types = []
  for (const sym of checker.getExportsOfModule(mod)) {
    const real = sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym
    const isValue = !!(real.flags & ts.SymbolFlags.Value)
    if (!isValue) {
      types.push(sym.getName())
      continue
    }
    const type = checker.getTypeOfSymbolAtLocation(real, real.declarations?.[0] ?? file)
    const props = /^[A-Z]/.test(sym.getName())
      ? propsOf(type, real.declarations?.[0] ?? file)
      : null
    values.push({ name: sym.getName(), props })
  }
  const order = (a, b) => a.localeCompare(b)
  values.sort((a, b) => order(a.name, b.name))
  return { values, types: types.sort(order) }
}

// ── the first story as the usage example ────────────────────────────────────────────────────

function exampleOf(c) {
  const file = join(root, 'src/components', c.name, `${c.name}.stories.tsx`)
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
  let found
  sf.forEachChild((n) => {
    if (found || !ts.isVariableStatement(n)) return
    if (!n.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) return
    for (const d of n.declarationList.declarations) {
      if (
        d.name.getText() === 'meta' ||
        !d.initializer ||
        !ts.isObjectLiteralExpression(d.initializer)
      )
        continue
      const render = d.initializer.properties.find(
        (p) => ts.isPropertyAssignment(p) && p.name.getText() === 'render',
      )
      if (!render || !ts.isArrowFunction(render.initializer)) continue
      let body = render.initializer.body
      while (ts.isParenthesizedExpression(body)) body = body.expression
      if (!(ts.isJsxElement(body) || ts.isJsxSelfClosingElement(body) || ts.isJsxFragment(body)))
        continue
      const lines = body
        .getText()
        .replace(/\s*\{\.\.\.args\}/g, '')
        .split('\n')
      const indent = Math.min(
        ...lines
          .slice(1)
          .filter((l) => l.trim())
          .map((l) => l.match(/^ */)[0].length),
        Infinity,
      )
      const text = [
        lines[0],
        ...lines.slice(1).map((l) => l.slice(Number.isFinite(indent) ? indent - 0 : 0)),
      ]
        .join('\n')
        .trim()
      if (text.split('\n').length <= 40 && !/\bargs\b/.test(text)) found = text
    }
  })
  return found
}

// ── output ───────────────────────────────────────────────────────────────────────────────────

const first = summaryOf
const plain = (s) => s.replace(/`/g, '')

function installBlock(c) {
  const slug = c.core ? CORE_ITEM : kebab(c.name)
  const items = resolveItems(manifest, [c.core ? 'core' : c.name]).items
  const npm = npmDeps(items.filter((i) => c.core || i.kind !== 'core'))
  const specs = Object.entries(npm).map(([n, v]) => `${n}@${v}`)
  return [
    `- npm package: \`import { ${c.core ? 'GlassSurface' : c.name} } from '${NAME}'\` (plus \`import '${NAME}/styles.css'\` once)`,
    `- liquid-glass-elements CLI: \`${CLI} ${c.core ? 'init' : `add ${slug}`}\``,
    `- shadcn CLI (compatible registry): \`npx shadcn@latest add ${SITE}/r/${slug}.json\` (or \`${NAMESPACE}/${slug}\` once components.json has the \`${NAMESPACE}\` registry)`,
    ...(specs.length ? [`- npm dependencies of the copied source: ${specs.join(', ')}`] : []),
  ].join('\n')
}

function reference() {
  const md = readFileSync(join(root, 'docs/reference.md'), 'utf8')
  const cut = md.indexOf('\n## 组件')
  return (cut === -1 ? md : md.slice(0, cut)).replace(/^# .*\n+/, '').trim()
}

const features = readFileSync(join(root, 'src/docs/Introduction.mdx'), 'utf8')
  .split('\n')
  .filter((l) => /^- \*\*/.test(l))
  .map((l) => l.replace(/\*\*/g, ''))

const summary = `${(pkg.description ?? 'Liquid Glass components for React').replace(/\.$/, '')}. React component library (npm package \`${NAME}\`) built on Radix UI primitives, with iOS 26 / macOS Tahoe style glass: ${components.length} components, light/dark, 13 accent presets, performance modes, accessibility modes. Install it from npm, or copy the source with its own CLI; the registry is also compatible with the shadcn CLI.`

const install = `## Install

Three routes; pick one.

1. **npm package** (recommended): \`npm install ${NAME}\`, then \`import '${NAME}/styles.css'\` once and \`import { Button } from '${NAME}'\`. Peer dependencies: react and react-dom 18.2+ or 19.
2. **liquid-glass-elements CLI** (copies the source into any React project): \`${CLI} init\` writes the one stylesheet \`styles/liquid-glass.css\` and the core, then \`${CLI} add dialog select\` copies only .ts/.tsx (\`list\` shows all names; \`--all\` adds everything; \`init --theme\` adds the optional Tailwind v4 aliases).
   The CSS is one plain file (no Tailwind classes or \`@source\` needed): backdrop-filter, SVG refraction, layered highlights, system-preference variants and tokens are not expressible as utilities.
3. **shadcn CLI** (if the project already uses shadcn: the registry is compatible with the shadcn CLI and copies the same source; Tailwind v4, shadcn CLI 4.7+):
   \`npx shadcn@latest add ${SITE}/r/<name>.json\`, for example \`npx shadcn@latest add ${SITE}/r/dialog.json\`.
   Items: \`${CORE_ITEM}\` (the base: glass engine, ThemeProvider and the one stylesheet \`styles/liquid-glass.css\`; every component depends on it), one TypeScript-only item per component (kebab-case, e.g. \`date-picker\`, \`otp-field\`) and the optional \`${CORE_ITEM}-theme\` (Tailwind v4 colour, radius and shadow aliases). The catalog is ${SITE}/r/registry.json.
   Optional namespace in components.json: \`"registries": { "${NAMESPACE}": "${SITE}/r/{name}.json" }\`, then \`npx shadcn@latest add ${NAMESPACE}/dialog\`.
   Files go to \`<aliases.components>/liquid-glass/\` (src/components/liquid-glass in Vite, components/liquid-glass in Next.js without src/). The stylesheet loads with the first component; wrap the app in \`ThemeProvider\` from \`@/components/liquid-glass/theme\`.`

function componentSection(c, full) {
  const { values, types } = describeExports(c)
  const lines = [`### ${c.name}`, '']
  lines.push(plain(summaryOf(c.info.description)))
  lines.push('')
  lines.push(`- Docs: ${docsUrl(c.info.group, c.name)}`)
  lines.push(
    `- Import (npm): \`import { ${values
      .filter((v) => v.props !== null || /^[A-Z]/.test(v.name))
      .slice(0, 12)
      .map((v) => v.name)
      .join(', ')} } from '${NAME}'\``,
  )
  lines.push(
    `- Import (copied source): \`import { ${c.name} } from '@/components/liquid-glass/${c.name}'\``,
  )
  lines.push(installBlock(c))
  if (types.length) lines.push(`- Types: ${types.map((t) => `\`${t}\``).join(', ')}`)
  const ex = full ? exampleOf(c) : undefined
  if (ex) lines.push('', 'Example:', '', '```tsx', ex, '```')
  for (const v of values) {
    if (!v.props) continue
    lines.push('', `#### ${v.name} props`, '')
    if (!v.props.length) {
      lines.push("No props of its own beyond the underlying element's attributes.")
      continue
    }
    for (const p of v.props)
      lines.push(`- \`${p.name}${p.optional ? '?' : ''}: ${p.type}\`${p.doc ? ` — ${p.doc}` : ''}`)
  }
  return lines.join('\n')
}

const byGroup = new Map()
for (const c of components) {
  const g = c.info.group ?? 'Other'
  if (!byGroup.has(g)) byGroup.set(g, [])
  byGroup.get(g).push(c)
}

const llms = `# Liquid Glass UI

> ${summary}

Every component has a docs page with interactive examples and a props table. The full text of this file with props, imports and examples for every component is in [llms-full.txt](${SITE}/llms-full.txt).

${features.map((f) => f).join('\n')}

## Docs

- [Introduction](${guidePage('')}): overview and gallery
- [Installation](${guidePage('installation')}): npm, the bundled CLI, the shadcn CLI (compatible registry) and manual copy
- [Use with Next.js](${guidePage('installation')}#nextjs): App Router and Pages Router (a section of Installation)
- [Theme and glass modes](${guidePage('theme')}): accent colours, light/dark, performance modes
- [Accessibility](${guidePage('accessibility')})
- [Browser support](${guidePage('browser-support')})
- [Source and issues](https://github.com/kejie1/liquid-glass-ui)

${install}

${[...byGroup]
  .map(
    ([g, list]) =>
      `## ${g}\n\n${list
        .map(
          (c) =>
            `- [${c.name}](${docsUrl(c.info.group, c.name)}): ${plain(first(c.info.description))} Registry item: \`${c.core ? CORE_ITEM : kebab(c.name)}\`.`,
        )
        .join('\n')}`,
  )
  .join('\n\n')}

## Optional

- [llms-full.txt](${SITE}/llms-full.txt): props, imports and an example for every component
- [shadcn registry catalog](${SITE}/r/registry.json)
`

const full = `# Liquid Glass UI (full)

> ${summary}

${features.join('\n')}

${install}

## Background

${reference()}

## Components

Import names and props come from the TypeScript source. Only props the library declares are listed; every component also accepts the attributes of the element or Radix primitive it renders.

${[...byGroup]
  .map(([g, list]) => `## ${g}\n\n${list.map((c) => componentSection(c, true)).join('\n\n')}`)
  .join('\n\n')}
`

mkdirSync(OUT, { recursive: true })
writeFileSync(join(OUT, 'llms.txt'), llms)
writeFileSync(join(OUT, 'llms-full.txt'), full)
console.log(
  `Wrote llms.txt (${(llms.length / 1024).toFixed(0)} kB) and llms-full.txt (${(full.length / 1024).toFixed(0)} kB) for ${components.length} components to ${OUT}`,
)

if (CHECK) {
  const problems = []
  for (const c of components) {
    if (!full.includes(`### ${c.name}\n`)) problems.push(`llms-full.txt lacks ${c.name}`)
    if (!llms.includes(`[${c.name}]`)) problems.push(`llms.txt lacks ${c.name}`)
  }
  if (/undefined|\[object/.test(llms + full))
    problems.push('"undefined" or "[object" in the output')
  rmSync(OUT, { recursive: true, force: true })
  if (problems.length) {
    console.error(problems.map((p) => `  ✖ ${p}`).join('\n'))
    process.exit(1)
  }
  console.log('✔ llms.txt and llms-full.txt cover every component')
}
