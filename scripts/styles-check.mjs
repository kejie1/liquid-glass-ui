// Checks that the CSS we hand to other people's apps cannot change their own Tailwind classes.
//
// - dist/styles.css (run `npm run build` first) holds only the library's classes (lg-*, lq-*,
//   liqui-* and the .dark state) and no Tailwind theme, components or utilities layer. A stray
//   utility (.hidden, .flex...) would join the host app's utilities layer and beat its responsive
//   variants, and an early `@layer utilities` would order the app's `base` (preflight) after its
//   utilities, so p-6 or text-2xl stop working.
// - src/styles/theme.css (the optional Tailwind v4 aliases) defines no --spacing-*, --container-*
//   or --breakpoint-* keys: Tailwind reads max-w-md, w-sm... from --spacing-* first, so an alias
//   such as --spacing-md shrinks every max-w-md box in the app.
// - The held-knob looks stay on the knob being held: no `:active .lg-slider-thumb` rule without
//   `:focus` (it would swell both knobs of a range slider), and the switch knob rests white
//   instead of letting the track show through.
// - Every rule with `-webkit-backdrop-filter` also has the standard `backdrop-filter`, after it,
//   in dist/styles.css and in every source file under src/ (the copied install's
//   styles/liquid-glass.css and the registry are those files concatenated, and the app's own
//   bundler minifies them again). A minifier keeps only the last of the pair: with the standard
//   one first, Chromium and Firefox lost the blur on .lg-standard (Card, Accordion, List...).
// - Floating panels (popover, menu, dialog, sheet, toast, pickers...) keep the panel tint: the
//   `:where(.lg-surface[data-elevation='float'][data-material='thick'])` rule, light and dark, has
//   --lq-tint / --lq-tint-deep alphas of at least 0.9 / 0.75 (the Card's density once the glass
//   draws the tint at 0.79), and no source rule gives a panel class a tint of its own: a lighter
//   one there made the toast and the action sheet show the page through as coloured blobs.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const problems = []
const css = readFileSync('dist/styles.css', 'utf8')
const bare = css.replace(/url\([^)]*\)/g, '').replace(/"[^"]*"|'[^']*'/g, '')
const OURS = /^(lg|lq|liqui)-|^dark$/
const foreign = [
  ...new Set([...bare.matchAll(/(?<![\w-])\.(-?[A-Za-z_][\w-]*)/g)].map((m) => m[1])),
]
  .filter((name) => !OURS.test(name))
  .filter((name) => !/^\d/.test(name))
if (foreign.length)
  problems.push(`dist/styles.css has classes that are not ours: .${foreign.join(', .')}`)
const layers = [
  ...new Set(
    [...bare.matchAll(/@layer\s+([\w-]+(?:\s*,\s*[\w-]+)*)/g)].flatMap((m) =>
      m[1].split(/\s*,\s*/),
    ),
  ),
]
const extra = layers.filter((l) => l !== 'base' && l !== 'properties')
if (extra.length) problems.push(`dist/styles.css declares the cascade layer(s) ${extra.join(', ')}`)

const rules = [...bare.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
  selectors: m[1].split(',').map((x) => x.trim()),
  body: m[2],
}))
const loose = rules
  .flatMap((r) => r.selectors)
  .filter((sel) => /:active\s+\.lg-slider-thumb(?!:focus)(?![\w-])/.test(sel))
if (loose.length)
  problems.push(
    `dist/styles.css swells every slider knob on press (use .lg-slider-thumb:focus): ${loose.join(', ')}`,
  )
const knob = rules.find((r) => r.selectors.includes('.lg-switch-thumb'))
if (!knob || !/background(?:-color)?:\s*(?:#fff\b|#ffffff\b|white\b)/i.test(knob.body))
  problems.push('dist/styles.css: .lg-switch-thumb must rest on an opaque white background')

/** Rules where `-webkit-backdrop-filter` has no standard `backdrop-filter` after it. */
function backdropOrderProblems(source) {
  const text = source.replace(/\/\*[\s\S]*?\*\//g, '')
  const bad = []
  for (const m of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const props = m[2]
      .split(';')
      .map((d) => d.split(':')[0].trim().toLowerCase())
      .filter(Boolean)
    const prefixed = props.lastIndexOf('-webkit-backdrop-filter')
    if (prefixed < 0) continue
    if (props.lastIndexOf('backdrop-filter') < prefixed) bad.push(m[1].trim().slice(-80))
  }
  return bad
}
const backdropFiles = [['dist/styles.css', css]]
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : [],
  )
for (const file of walk('src')) backdropFiles.push([file, readFileSync(file, 'utf8')])
for (const [file, text] of backdropFiles) {
  const bad = backdropOrderProblems(text)
  if (bad.length)
    problems.push(
      `${file}: -webkit-backdrop-filter without a standard backdrop-filter after it (put the prefixed one first): ${bad.join(' | ')}`,
    )
}

const PANEL = ":where(.lg-surface[data-elevation='float'][data-material='thick'])"
const flat = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ')
const alpha = (body, prop) => {
  const m = new RegExp(`${prop}\\s*:\\s*rgba\\([^)]*,\\s*([\\d.]+)\\s*\\)`).exec(body)
  return m ? Number(m[1]) : NaN
}
const glassCss = flat(readFileSync('src/styles/glass.css', 'utf8'))
const panelRules = [...glassCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) =>
  m[1].replace(/"/g, "'").includes(PANEL),
)
const lightRule = panelRules.find((m) => !/dark/.test(m[1]))
const darkRule = panelRules.find((m) => /dark/.test(m[1]))
for (const [name, rule] of [
  ['light', lightRule],
  ['dark', darkRule],
]) {
  if (!rule) {
    problems.push(`src/styles/glass.css: no ${name} panel tint rule ${PANEL}`)
    continue
  }
  const top = alpha(rule[2], '--lq-tint')
  const deep = alpha(rule[2], '--lq-tint-deep')
  if (!(top >= 0.9 && deep >= 0.75))
    problems.push(
      `src/styles/glass.css: the ${name} panel tint is too thin (--lq-tint ${top}, --lq-tint-deep ${deep}; need 0.9 / 0.75)`,
    )
}
const PANEL_CLASSES =
  /\.lg-(?:toast-panel|popover-panel|menu|menu-panel|combobox-panel|ms-panel|sheet-panel|alert|dialog|preview-panel|navmenu-panel|actionsheet-group|actionsheet-cancel-group|datepicker-popover|timepicker-popover)(?![\w-])/
for (const file of walk('src')) {
  for (const m of flat(readFileSync(file, 'utf8')).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/--lq-tint/.test(m[2]) || !PANEL_CLASSES.test(m[1])) continue
    if (/data-glass='off'|data-glass="off"|prefers-contrast/.test(m[1])) continue
    problems.push(
      `${file}: ${m[1].trim().slice(-70)} sets its own --lq-tint on a floating panel; panels share the tint in glass.css`,
    )
  }
}

const theme = readFileSync('src/styles/theme.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const clash = [...theme.matchAll(/(--(?:spacing|container|breakpoint)-[\w-]+)\s*:/g)].map(
  (m) => m[1],
)
if (clash.length)
  problems.push(`src/styles/theme.css redefines Tailwind size keys: ${clash.join(', ')}`)

if (problems.length) {
  for (const p of problems) console.error(`\u2716 ${p}`)
  process.exit(1)
}
console.log(
  `\u2714 styles.css has only lg-/lq-/liqui- classes and no Tailwind layers; knob press states are scoped; every -webkit-backdrop-filter has a standard one after it; floating panels share the dense panel tint; theme.css leaves Tailwind's sizes alone`,
)
