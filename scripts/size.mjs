// Bundle-size check: what an app pays for liquid-glass-elements, minified and compressed.
//
//   npm run build && npm run size            # check against size-budget.json
//   npm run size -- --json                    # machine-readable
//
// Each entry is bundled from dist/ with esbuild the way an app bundler would (minified,
// tree-shaken, package.json "sideEffects" honoured), with react / react-dom left external
// (peer dependencies) and every other dependency (Radix, cva, clsx, tailwind-merge) included.
// CSS entries are measured as shipped. Sizes are gzip (level 9) and brotli (quality 11); the
// budget applies to gzip. Over budget: an error annotation and exit code 1. Within 5% of it:
// a warning. In GitHub Actions a table goes to the job summary.
import { build } from 'esbuild'
import { appendFileSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const { budgets } = JSON.parse(readFileSync(join(root, 'size-budget.json'), 'utf8'))
const asJson = process.argv.includes('--json')
const WARN_AT = 0.95

async function bundle(code) {
  const out = await build({
    stdin: { contents: code, resolveDir: root, loader: 'js' },
    bundle: true,
    write: false,
    minify: true,
    treeShaking: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2020',
    external: ['react', 'react-dom', 'react/*', 'react-dom/*'],
    // CSS is measured on its own; bundled JS that imports it would only add noise.
    loader: { '.css': 'empty' },
    define: { 'process.env.NODE_ENV': '"production"' },
    logLevel: 'silent',
  })
  return Buffer.from(out.outputFiles[0].contents)
}

const measure = (buf) => ({
  raw: buf.length,
  gzip: gzipSync(buf, { level: 9 }).length,
  brotli: brotliCompressSync(buf, {
    params: {
      [constants.BROTLI_PARAM_QUALITY]: 11,
      [constants.BROTLI_PARAM_SIZE_HINT]: buf.length,
    },
  }).length,
})

const kb = (n) => `${(n / 1024).toFixed(2)} kB`

const rows = []
for (const b of budgets) {
  const buf = b.file ? readFileSync(join(root, b.file)) : await bundle(b.import)
  const size = measure(buf)
  const budget = Math.round(b.gzipKB * 1024)
  const ratio = size.gzip / budget
  const status = ratio > 1 ? 'over' : ratio > WARN_AT ? 'near' : 'ok'
  rows.push({ name: b.name, ...size, budget, ratio, status })
}

if (asJson) {
  console.log(JSON.stringify(rows, null, 1))
} else {
  const w = Math.max(...rows.map((r) => r.name.length))
  for (const r of rows) {
    const mark = r.status === 'over' ? '✖' : r.status === 'near' ? '!' : '✔'
    console.log(
      `${mark} ${r.name.padEnd(w)}  gzip ${kb(r.gzip).padStart(10)} / ${kb(r.budget).padStart(10)}` +
        `  (${(r.ratio * 100).toFixed(0)}%)  brotli ${kb(r.brotli).padStart(10)}  min ${kb(r.raw).padStart(10)}`,
    )
  }
}

const gh = process.env.GITHUB_ACTIONS === 'true'
for (const r of rows) {
  if (!gh || r.status === 'ok') continue
  const level = r.status === 'over' ? 'error' : 'warning'
  const verb = r.status === 'over' ? 'is over' : 'is within 5% of'
  console.log(
    `::${level} title=Bundle size::${r.name} ${verb} its budget: ${kb(r.gzip)} gzip, budget ${kb(r.budget)} (size-budget.json)`,
  )
}
if (process.env.GITHUB_STEP_SUMMARY) {
  const icon = { ok: '✅', near: '⚠️', over: '❌' }
  const lines = [
    '### Bundle size',
    '',
    '| Entry | gzip | budget (gzip) | used | brotli | minified |',
    '| --- | ---: | ---: | ---: | ---: | ---: |',
    ...rows.map(
      (r) =>
        `| ${icon[r.status]} ${r.name} | ${kb(r.gzip)} | ${kb(r.budget)} | ${(r.ratio * 100).toFixed(0)}% | ${kb(r.brotli)} | ${kb(r.raw)} |`,
    ),
    '',
    'JS entries are bundled from `dist/` with esbuild (minified, tree-shaken, react external); budgets live in `size-budget.json`.',
    '',
  ]
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n'))
}

const over = rows.filter((r) => r.status === 'over')
if (over.length) {
  console.error(
    `\n${over.length} entr${over.length > 1 ? 'ies are' : 'y is'} over budget. If the growth is intended, raise the budget in size-budget.json in the same change.`,
  )
  process.exit(1)
}
