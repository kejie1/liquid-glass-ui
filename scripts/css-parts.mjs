// Splits the component stylesheets into per-component parts for the copy-paste CLI.
//
// src/styles/{glass,components,forms,navigation,multiselect,data}.css stay the source of truth
// (the npm package's styles.css is built from them unchanged). Every rule there is assigned to
// the components whose source uses its lg-* classes (or keyframes): of the classes in a
// selector, the one with the fewest owners decides, since the rule only matters where that
// class is rendered; a selector list goes with the owners of all its selectors. Rules with no
// component class (the glass engine, perf mode, shared motion) go to a base part of their
// file. An at-rule (@media, @supports) is cloned around the rules it holds, keyframes go with
// every part that uses them, and a comment travels with the rule after it.
//
// Parts are written to src/styles/parts/ (generated, committed: `npx github:` runs from a git
// checkout with no build step). cli/manifest.json lists them per component and the order in
// which the CLI's generated liquid-glass.css imports them: the order of their first rule in
// the full stylesheet, so the cascade between parts matches the package's styles.css.
import postcss from 'postcss'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The split files, in the order liquid-glass.css imports them. */
export const SPLIT = ['glass', 'components', 'forms', 'navigation', 'multiselect', 'data']
/** Imported whole by every install, before (tokens) and after (vibrancy, a11y) the parts. */
export const BEFORE = ['src/styles/tokens.css']
export const AFTER = ['src/styles/vibrancy.css', 'src/styles/a11y.css']

const CLASS = /\.(lg-[a-zA-Z0-9_-]+)/g
const TOKEN = /lg-[a-z0-9]+(?:-[a-z0-9]+)*(-?\$\{)?/g

/**
 * Who renders which lg-* names. `sources` maps an item name to the code of its files;
 * `fallback` (stories) only claims names no item uses, e.g. classes for content users write.
 */
export function ownership(sources, fallback = {}) {
  const exact = new Map()
  const prefixes = []
  const scan = (name, code, onlyNew) => {
    for (const m of code.matchAll(TOKEN)) {
      const tok = m[0].replace(/\$\{$/, '')
      if (m[1]) {
        if (!onlyNew) prefixes.push([tok, name])
        continue
      }
      if (onlyNew && exact.has(tok)) continue
      if (!exact.has(tok)) exact.set(tok, new Set())
      exact.get(tok).add(name)
    }
  }
  for (const [name, code] of Object.entries(sources)) scan(name, code, false)
  const claimed = new Map()
  for (const [name, code] of Object.entries(fallback)) {
    for (const m of code.matchAll(TOKEN)) {
      if (m[1] || exact.has(m[0])) continue
      if (!claimed.has(m[0])) claimed.set(m[0], new Set())
      claimed.get(m[0]).add(name)
    }
  }
  return (token) => {
    const own = new Set(exact.get(token) ?? claimed.get(token) ?? [])
    for (const [p, n] of prefixes) if (token.startsWith(p)) own.add(n)
    return own
  }
}

/** Part name for a set of owners: `Button`, or `Combobox+MultiSelect` for a shared part. */
const keyOf = (owners) => (owners ? [...owners].sort().join('+') : null)

/** The lg-* classes of a selector's subject (its last compound, outside :has() / :not()). */
function subjectClasses(selector) {
  const flat = selector.replace(/\((?:[^()]|\([^()]*\))*\)/g, '()')
  const last =
    flat
      .split(/\s*[\s>+~]\s*/)
      .filter(Boolean)
      .pop() ?? ''
  return new Set([...last.matchAll(CLASS)].map((m) => m[1]))
}

/**
 * The owners that decide a selector's part: of its component classes, the one with the fewest
 * owners (ties: a class of the subject, then the rightmost). The rule only matches where every
 * class in it is rendered, so it is never needed without one of those owners.
 */
function ownersOfSelector(selector, ownersOf, core) {
  const subject = subjectClasses(selector)
  let best = null
  let bestScore = null
  for (const [, cls] of selector.matchAll(CLASS)) {
    const own = ownersOf(cls)
    if (own.has(core) || !own.size) continue
    const score = own.size * 2 - (subject.has(cls) ? 1 : 0)
    if (bestScore === null || score <= bestScore) {
      best = own
      bestScore = score
    }
  }
  return best
}

/** Keyframe names an animation / animation-name declaration refers to. */
function animationNames(decl, keyframes) {
  return decl.value
    .split(/[\s,]+/)
    .map((w) => w.trim())
    .filter((w) => keyframes.has(w))
}

/**
 * Split the stylesheets. `read(path)` returns a file's text. Returns
 * `{ parts: Map<name, { name, owners, css }>, order: string[] }`: a base part is named
 * `base-<file>` and has no owners; `order` is the cascade order of the parts.
 */
export function splitStyles(read, ownersOf, core = 'core') {
  const roots = SPLIT.map((file) => [file, postcss.parse(read(`src/styles/${file}.css`))])

  // Keyframes of every split file. Those also named by component code (inline animations) or by
  // the whole-file stylesheets stay in their file's base part, which every install has.
  const keyframes = new Map()
  for (const [file, root] of roots)
    root.walkAtRules(/keyframes$/, (at) => keyframes.set(at.params.trim(), { at, file }))
  const pinned = new Set()
  const always = [...BEFORE, ...AFTER].map(read).join('\n')
  for (const name of keyframes.keys()) {
    if (ownersOf(name).size || new RegExp(`\\b${name}\\b`).test(always)) pinned.add(name)
  }

  const parts = new Map()
  let seq = 0
  const partFor = (key, file) => {
    const name = key ?? `base-${file}`
    if (!parts.has(name))
      parts.set(name, { name, owners: key ? key.split('+') : [], root: postcss.root(), first: seq })
    return parts.get(name)
  }
  const users = new Map() // keyframes name -> Set of part names
  const units = [] // every selector placed, in source order

  // Clone `node` into `part` inside copies of its at-rule ancestors (reused while consecutive).
  const place = (part, node, ancestors, comments) => {
    let parent = part.root
    for (const at of ancestors) {
      const last = parent.last
      if (last && last.type === 'atrule' && last._from === at) parent = last
      else {
        const copy = at.clone({ nodes: [] })
        copy._from = at
        parent.append(copy)
        parent = copy
      }
    }
    for (const c of comments.splice(0)) parent.append(c.clone())
    parent.append(node)
  }

  for (const [file, root] of roots) {
    const pending = [] // comments waiting for the next rule
    const visit = (container, ancestors) => {
      for (const node of container.nodes ?? []) {
        seq++
        if (node.type === 'comment') pending.push(node)
        else if (node.type === 'atrule' && /keyframes$/.test(node.name)) {
          if (pinned.has(node.params.trim()))
            place(partFor(null, file), node.clone(), ancestors, pending)
          else pending.length = 0 // placed below, with the parts that use it
        } else if (node.type === 'atrule' && node.nodes) visit(node, [...ancestors, node])
        else if (node.type === 'atrule')
          place(partFor(null, file), node.clone(), ancestors, pending)
        else if (node.type === 'rule') {
          // A selector list stays one rule (no duplicated declarations): in the part of all
          // its selectors' owners together, or in base if one of them has no component class.
          const owners = new Set()
          let base = false
          for (const sel of node.selectors) {
            const own = ownersOfSelector(sel, ownersOf, core)
            if (!own) base = true
            else for (const o of own) owners.add(o)
          }
          const groups = new Map([[base ? null : keyOf(owners), node.selectors]])
          for (const [key, selectors] of groups) {
            const part = partFor(key, file)
            const copy = node.clone()
            if (groups.size > 1) copy.selectors = selectors
            place(part, copy, ancestors, pending)
            const props = new Set()
            copy.each((d) => {
              if (d.type === 'decl') props.add(d.prop)
            })
            for (const sel of selectors) units.push({ part: part.name, sel, props })
            node.walkDecls(/^animation(-name)?$/, (d) => {
              for (const k of animationNames(d, keyframes)) {
                if (!users.has(k)) users.set(k, new Set())
                users.get(k).add(part.name)
              }
            })
          }
        }
      }
    }
    visit(root, [])
    if (pending.length) place(partFor(null, file), postcss.comment({ text: '' }), [], pending)
  }

  // Unpinned keyframes go with every part that animates with them (a duplicate definition is
  // identical, so whichever wins is the same), or to their file's base part if none does.
  for (const [name, { at, file }] of keyframes) {
    if (pinned.has(name)) continue
    const ancestors = []
    for (let p = at.parent; p && p.type === 'atrule'; p = p.parent) ancestors.unshift(p)
    const targets = [...(users.get(name) ?? [])]
    if (!targets.length) targets.push(partFor(null, file).name)
    for (const t of targets) place(parts.get(t), at.clone(), ancestors, [])
  }

  const out = new Map()
  for (const [name, p] of parts) {
    p.root.walkComments((c) => {
      if (!c.text) c.remove()
    })
    const css = p.root
      .toString()
      .replace(/^\s+/, '')
      .replace(/\n{3,}/g, '\n\n')
    out.set(name, { name, owners: p.owners, first: p.first, css: `${css.trimEnd()}\n` })
  }
  return { parts: out, order: cascadeOrder(out, units) }
}

/** Specificity as one number (ids, classes / attributes / pseudo-classes, types). */
function specificity(selector) {
  const s = selector.replace(/:where\((?:[^()]|\([^()]*\))*\)/g, '')
  const ids = (s.match(/#[\w-]+/g) ?? []).length
  const classes = (s.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) ?? []).length
  const types =
    (s.replace(/\[[^\]]+\]|\([^)]*\)/g, '').match(/(^|[\s>+~])[a-z][\w-]*/g) ?? []).length +
    (s.match(/::[\w-]+/g) ?? []).length
  return ids * 10000 + classes * 100 + types
}

/**
 * Could two selectors style the same element with the same weight? Conservative: equal
 * specificity, a shared property, and a shared subject class (or, when a subject has no lg-*
 * class, any shared class or none at all).
 */
function mayConflict(a, b) {
  if (a.spec !== b.spec) return false
  let shared = false
  for (const p of a.props) if (b.props.has(p)) shared = true
  if (!shared) return false
  if (a.subject.size && b.subject.size) return [...a.subject].some((c) => b.subject.has(c))
  if (!a.all.size || !b.all.size) return true
  return [...a.all].some((c) => b.all.has(c))
}

/**
 * The order the parts are imported in: wherever two rules of different parts may override
 * each other, the part of the earlier one comes first (so the later one still wins, as in the
 * full stylesheet); otherwise the order of each part's first rule. Throws on a cycle.
 */
function cascadeOrder(parts, units) {
  for (const u of units) {
    u.spec = specificity(u.sel)
    u.subject = subjectClasses(u.sel)
    u.all = new Set([...u.sel.matchAll(CLASS)].map((m) => m[1]))
  }
  const after = new Map([...parts.keys()].map((n) => [n, new Set()]))
  for (let i = 0; i < units.length; i++) {
    for (let j = i + 1; j < units.length; j++) {
      const a = units[i]
      const b = units[j]
      if (a.part !== b.part && mayConflict(a, b)) after.get(a.part).add(b.part)
    }
  }
  const indegree = new Map([...parts.keys()].map((n) => [n, 0]))
  for (const set of after.values()) for (const n of set) indegree.set(n, indegree.get(n) + 1)
  const first = (n) => parts.get(n).first
  const ready = [...parts.keys()].filter((n) => !indegree.get(n))
  const order = []
  while (ready.length) {
    ready.sort((x, y) => first(x) - first(y))
    const n = ready.shift()
    order.push(n)
    for (const m of after.get(n)) {
      indegree.set(m, indegree.get(m) - 1)
      if (!indegree.get(m)) ready.push(m)
    }
  }
  if (order.length !== parts.size) {
    const stuck = [...parts.keys()].filter((n) => !order.includes(n))
    throw new Error(
      `css-parts: no cascade order for ${stuck.join(', ')} (rules override each other both ways)`,
    )
  }
  return order
}

/** Convenience for scripts: read relative to the repo root. */
export const reader = (root) => (p) => readFileSync(join(root, p), 'utf8')
