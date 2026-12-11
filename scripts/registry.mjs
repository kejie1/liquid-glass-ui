// Builds a shadcn-compatible registry from cli/manifest.json, the same dependency closure the CLI's
// `add` copies, so `npx shadcn@latest add <url>` and `npx liquid-glass-elements add` write the
// same files.
//
//   node scripts/registry.mjs                      write generated/site/r/ (what the docs site serves)
//   node scripts/registry.mjs --check              write it, validate it against the shadcn schemas
//                                                  and compare it with what the CLI writes
//   node scripts/registry.mjs --out dir            write somewhere else (dir/r/…)
//   node scripts/registry.mjs --base-url http://localhost:4300
//                                                  the origin the registryDependencies point at
//                                                  (default: the docs site on GitHub Pages)
//
// Output: r/registry.json (the catalog), r/liquid-glass.json (the base item) and one
// r/<component>.json per component, e.g. r/dialog.json, r/date-picker.json.
//
// Design (the long version is in CHANGELOG.md and the CopyInstall guide)
//   - `liquid-glass` is the base item: the glass engine, ThemeProvider and tokens, GlassSurface,
//     the shared lib/ helpers and ALL the component CSS parts with the styles entry that imports
//     them in cascade order. Every component depends on it by URL.
//   - A component item holds that component's own source files, depends on the base item and on
//     the components it builds on (full URLs in registryDependencies), and lists its npm packages.
//   - Every file has an explicit target under the project's components directory
//     (@components/liquid-glass/…, i.e. src/components/liquid-glass in a Vite app, components/
//     liquid-glass in a Next.js app without src/), the same place the CLI writes to.
//   - The stylesheet is loaded from JavaScript (see STYLE_IMPORT below), not through the
//     registry's `css` field: its @import paths are copied verbatim into the app's CSS file and
//     a relative path that is right for Vite's src/index.css is wrong for Next's app/globals.css,
//     while `@/…` does not resolve in Next's PostCSS pipeline.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { componentInfo, summaryOf } from './lib/component-info.mjs'
import { CORE_ITEM, NAMESPACE, SITE, kebab } from './lib/names.mjs'
import { DEFAULT_DIR, resolveItems, stylesEntry, transformFile } from '../cli/lib/transform.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const manifest = JSON.parse(readFileSync(join(root, 'cli/manifest.json'), 'utf8'))

const args = process.argv.slice(2)
const flag = (name) => {
  const i = args.indexOf(name)
  return i === -1 ? undefined : args[i + 1]
}
const CHECK = args.includes('--check')
const BASE_URL = (flag('--base-url') ?? SITE).replace(/\/$/, '')
const OUT = resolve(
  root,
  flag('--out') ??
    (CHECK ? join(mkdtempSync(join(tmpdir(), 'lg-registry-')), 'site') : 'generated/site'),
)
const R = join(OUT, 'r')

/** Registry files are installed under the project's components directory (aliases.components). */
const TARGET_ROOT = '@components/liquid-glass'

/**
 * The one file the registry changes: `lib/cx.ts`, which every component imports, also imports the
 * stylesheet, so the CSS loads with the first component without touching the app's CSS file.
 * (See the header: the registry's `css` field cannot express a path that works in every framework.)
 */
export const STYLE_IMPORT = "import '../styles/liquid-glass.css'\n"
const STYLE_IMPORT_FILE = 'lib/cx.ts'

const known = new Set(Object.values(manifest.items).flatMap((i) => i.files.map((f) => f.path)))
const read = (p) => readFileSync(join(root, p), 'utf8')
const options = { version: manifest.version }
const url = (name) => `${BASE_URL}/r/${name}.json`

function fileType(target) {
  if (target.endsWith('.css')) return 'registry:file'
  if (target.startsWith('lib/')) return /(^|\/)use-/.test(target) ? 'registry:hook' : 'registry:lib'
  return 'registry:component'
}

/** One registry file for a manifest file: the same text the CLI writes, plus the target. */
function registryFile(f) {
  let content = transformFile(read(f.path), f.path, known, options)
  if (f.target === STYLE_IMPORT_FILE) {
    // After the banner comment, which is the first line.
    const nl = content.indexOf('\n') + 1
    content = content.slice(0, nl) + STYLE_IMPORT + content.slice(nl)
  }
  return {
    path: f.path,
    type: fileType(f.target),
    target: `${TARGET_ROOT}/${f.target}`,
    content,
  }
}

const npmSpecs = (npm) =>
  Object.entries(npm ?? {})
    .map(([n, v]) => `${n}@${v}`)
    .sort()
const dedupeFiles = (files) => [...new Map(files.map((f) => [f.target, f])).values()]

export function buildRegistry() {
  const items = []
  const all = Object.values(manifest.items)
  const components = all.filter((i) => i.kind === 'component')

  // The base item: core + every lib helper + every CSS file (parts, shared parts, base CSS).
  const baseSources = [
    ...all.filter((i) => i.kind === 'core' || i.kind === 'lib' || i.kind === 'css'),
    ...components,
  ]
  const baseFiles = baseSources.flatMap((i) =>
    i.files
      .filter((f) => i.kind !== 'component' || f.target.startsWith('styles/'))
      .map((f) => ({ f, kind: i.kind })),
  )
  const files = baseFiles.map(({ f }) => registryFile(f))
  // The styles entry the CLI writes after `add --all`: every part, in cascade order.
  const allTargets = new Set(baseSources.flatMap((i) => i.files.map((f) => f.target)))
  files.push({
    path: 'src/styles/liquid-glass.css',
    type: 'registry:file',
    target: `${TARGET_ROOT}/${manifest.styles.entry}`,
    content: stylesEntry(manifest, (t) => allTargets.has(t), null),
  })
  const core = all.find((i) => i.kind === 'core')
  items.push({
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: CORE_ITEM,
    type: 'registry:lib',
    title: 'Liquid Glass',
    description:
      'The base of Liquid Glass: the glass engine, ThemeProvider and tokens, GlassSurface, the shared helpers and all component styles (loaded with the first component). Every component item depends on it.',
    author: 'kejie1',
    dependencies: npmSpecs(
      Object.assign({}, ...baseSources.filter((i) => i.kind !== 'component').map((i) => i.npm)),
    ),
    files: dedupeFiles(files),
    docs: [
      'Liquid Glass installed in your components directory (liquid-glass/).',
      'Wrap your app in <ThemeProvider> from "@/components/liquid-glass/theme" (accent, light/dark, glass mode); `.dark` on <html> works as in shadcn/ui.',
      "The stylesheet loads with the first component you import (lib/cx.ts imports it). It does not touch your own CSS file or the shadcn theme: styles/theme.css (the Tailwind colour aliases) is copied but not imported because it would override shadcn's own accent colour; import it yourself if you want those aliases.",
      `Docs: ${SITE}`,
    ].join('\n'),
    meta: { version: manifest.version, provides: core.provides },
  })

  for (const item of components) {
    const info = componentInfo(root, item.name)
    const deps = resolveItems(manifest, [item.name]).items
    const others = deps.filter((i) => i.kind === 'component' && i.name !== item.name)
    items.push({
      $schema: 'https://ui.shadcn.com/schema/registry-item.json',
      name: kebab(item.name),
      type: 'registry:component',
      title: info.title,
      description: summaryOf(info.description),
      author: 'kejie1',
      dependencies: npmSpecs(item.npm),
      registryDependencies: [url(CORE_ITEM), ...others.map((i) => url(kebab(i.name)))],
      files: item.files.filter((f) => !f.target.startsWith('styles/')).map(registryFile),
      meta: {
        version: manifest.version,
        ...(info.group ? { group: info.group } : {}),
        docs: `${SITE}/?path=/docs/${kebab(info.group ?? '')}-${kebab(item.name).replace(/-/g, '')}--docs`,
      },
    })
  }
  return items
}

const stripContent = (item) => ({
  ...item,
  files: item.files.map((f) => {
    const copy = { ...f }
    delete copy.content
    return copy
  }),
})

function write(items) {
  rmSync(R, { recursive: true, force: true })
  mkdirSync(R, { recursive: true })
  for (const item of items)
    writeFileSync(join(R, `${item.name}.json`), `${JSON.stringify(item, null, 2)}\n`)
  const catalog = {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'liquid-glass',
    homepage: SITE,
    items: items.map(stripContent),
  }
  writeFileSync(join(R, 'registry.json'), `${JSON.stringify(catalog, null, 2)}\n`)
  return catalog
}

// ── --check ───────────────────────────────────────────────────────────────────────────────────

async function validate(items, catalog) {
  const { default: Ajv } = await import('ajv')
  const schema = (f) => {
    // ajv knows draft-07 by its http:// id; the shadcn files name it with https://.
    const rest = JSON.parse(readFileSync(join(root, 'scripts/schemas', f), 'utf8'))
    delete rest.$schema
    return rest
  }
  const ajv = new Ajv({ strict: false, allErrors: true })
  const itemSchema = schema('registry-item.json')
  ajv.addSchema(itemSchema, 'https://ui.shadcn.com/schema/registry-item.json')
  const validateItem = ajv.compile(itemSchema)
  const validateCatalog = ajv.compile(schema('registry.json'))
  const errors = []
  for (const item of items) {
    if (!validateItem(item)) errors.push(`${item.name}: ${ajv.errorsText(validateItem.errors)}`)
  }
  if (!validateCatalog(catalog))
    errors.push(`registry.json: ${ajv.errorsText(validateCatalog.errors)}`)
  // Every registryDependency must be an item of this registry.
  const names = new Set(items.map((i) => i.name))
  for (const item of items)
    for (const dep of item.registryDependencies ?? []) {
      const name = dep.slice(`${BASE_URL}/r/`.length).replace(/\.json$/, '')
      if (!dep.startsWith(`${BASE_URL}/r/`) || !names.has(name))
        errors.push(`${item.name}: registryDependency ${dep} is not an item`)
    }
  return errors
}

/** Run the CLI into a temp project and compare what it wrote with the registry's files. */
function compareWithCli(items) {
  const byName = new Map(items.map((i) => [i.name, i]))
  const closure = (name, seen = new Set()) => {
    if (seen.has(name)) return seen
    seen.add(name)
    for (const dep of byName.get(name).registryDependencies ?? [])
      closure(dep.slice(`${BASE_URL}/r/`.length).replace(/\.json$/, ''), seen)
    return seen
  }
  const errors = []
  const cli = join(root, 'cli/index.mjs')
  const project = mkdtempSync(join(tmpdir(), 'lg-registry-cli-'))
  writeFileSync(
    join(project, 'package.json'),
    JSON.stringify({ dependencies: { react: '19.0.0' } }),
  )
  const run = (...a) =>
    execFileSync(
      'node',
      [cli, ...a, '--dir', DEFAULT_DIR, '--tailwind', 'v4', '--cwd', project, '-y'],
      {
        stdio: 'pipe',
      },
    )
  const unquote = (content, file) =>
    file.target.endsWith(`/${STYLE_IMPORT_FILE}`) ? content.replace(STYLE_IMPORT, '') : content
  const targetPath = (t) => t.slice(`${TARGET_ROOT}/`.length)
  run('init')
  run('add', '--all')
  // 1. Everything the CLI writes for `add --all` is in the registry, byte for byte.
  const everything = new Map()
  for (const item of items)
    for (const f of item.files) everything.set(targetPath(f.target), unquote(f.content, f))
  const written = []
  const walk = (dir, rel = '') => {
    for (const e of readdirSyncSafe(join(dir))) {
      const p = rel ? `${rel}/${e.name}` : e.name
      if (e.isDirectory()) walk(join(dir, e.name), p)
      else written.push(p)
    }
  }
  const out = join(project, DEFAULT_DIR)
  walk(out)
  for (const p of written) {
    const expect = everything.get(p)
    if (expect === undefined) errors.push(`the CLI writes ${p}, which no registry item has`)
    else if (expect !== readFileSync(join(out, p), 'utf8'))
      errors.push(`${p} differs between the CLI and the registry`)
  }
  // 2. Each component's closure in the registry covers what `add <name>` writes for it.
  for (const item of items.filter((i) => i.name !== CORE_ITEM)) {
    const dir = mkdtempSync(join(tmpdir(), 'lg-registry-one-'))
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ dependencies: { react: '19.0.0' } }))
    const sub = (...a) =>
      execFileSync(
        'node',
        [cli, ...a, '--dir', DEFAULT_DIR, '--tailwind', 'v4', '--cwd', dir, '-y'],
        {
          stdio: 'pipe',
        },
      )
    sub('init')
    sub('add', item.name)
    const have = new Set()
    for (const name of closure(item.name))
      for (const f of byName.get(name).files) have.add(targetPath(f.target))
    const base = join(dir, DEFAULT_DIR)
    const files = []
    const collect = (d, rel = '') => {
      for (const e of readdirSyncSafe(d)) {
        const p = rel ? `${rel}/${e.name}` : e.name
        if (e.isDirectory()) collect(join(d, e.name), p)
        else files.push(p)
      }
    }
    collect(base)
    for (const p of files)
      if (!have.has(p) && p !== manifest.styles.entry)
        errors.push(`${item.name}: \`add\` writes ${p}, the registry closure lacks it`)
    rmSync(dir, { recursive: true, force: true })
  }
  rmSync(project, { recursive: true, force: true })
  return errors
}

import { readdirSync } from 'node:fs'
function readdirSyncSafe(dir) {
  return readdirSync(dir, { withFileTypes: true })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const items = buildRegistry()
  const catalog = write(items)
  const kb = Math.round(items.reduce((n, i) => n + JSON.stringify(i).length, 0) / 1024)
  console.log(`Wrote ${items.length} registry items (${kb} kB) to ${R}`)
  if (CHECK) {
    const errors = [...(await validate(items, catalog)), ...compareWithCli(items)]
    if (!flag('--out')) rmSync(dirname(dirname(R)), { recursive: true, force: true })
    if (errors.length) {
      console.error(errors.map((e) => `  ✖ ${e}`).join('\n'))
      console.error(`\n✖ ${errors.length} problems in the registry`)
      process.exit(1)
    }
    console.log(
      `✔ ${items.length} items match the shadcn schemas, and the CLI writes the same files (namespace ${NAMESPACE})`,
    )
  }
}
