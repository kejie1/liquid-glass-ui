// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// The stories are the docs examples too (site/scripts/generate.mjs copies them), so a footer
// button that does nothing ships to users as copy-paste code. In a Dialog, Sheet or Drawer
// footer, a plain <Button> does not close the panel on its own: it has to sit in the matching
// Close with asChild (DialogAction is already a Close). A "Cancel" that stayed open came from
// exactly this in the Dialog `Sheet` story.
const storyFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? storyFiles(join(dir, e.name))
      : e.name.endsWith('.stories.tsx')
        ? [join(dir, e.name)]
        : [],
  )

describe('dialog footers in stories', () => {
  const files = storyFiles('src')
  it('finds the story files', () => {
    expect(files.length).toBeGreaterThan(50)
  })
  it.each(files)('%s: every footer Button closes its panel', (path) => {
    const code = readFileSync(path, 'utf8')
    const unwired: string[] = []
    for (const m of code.matchAll(/<(Dialog|Sheet|Drawer)Footer\b[^>]*>([\s\S]*?)<\/\1Footer>/g)) {
      const [, kind, body] = m
      for (const b of body.matchAll(/<Button\b[\s\S]*?<\/Button>/g)) {
        const before = body.slice(0, b.index).trimEnd()
        if (!before.endsWith(`<${kind}Close asChild>`)) unwired.push(b[0].replace(/\s+/g, ' '))
      }
    }
    expect(unwired).toEqual([])
  })
})

// The same family one level up: a library component given a state prop (`open`, `checked`,
// `pressed`, `aria-pressed`) with no handler is frozen, so clicking it does nothing visible.
// The Menubar "View" checkboxes and the Toolbar "Share" toggle were like that. Use the
// `default…` prop, or pair the state with its setter.
const HANDLERS: Record<string, RegExp> = {
  open: /\bonOpenChange=/,
  checked: /\bonCheckedChange=|\bonChange=/,
  pressed: /\bonPressedChange=/,
  'aria-pressed': /\bonClick=/,
}
// Held open on purpose: a board of popovers that shows where the tail lands on each side.
const HELD = new Set(['src/components/Popover/PopoverTail.stories.tsx:Popover'])

describe('state props in stories', () => {
  const files = storyFiles('src/components')
  it.each(files)('%s: no frozen open / checked / pressed', (path) => {
    const code = readFileSync(path, 'utf8')
    const imported = new Set<string>()
    for (const m of code.matchAll(/import\s*\{([^}]*)\}\s*from\s*'\.\.?\/(?!.*stories)[^']*'/g))
      for (const name of m[1].split(',')) imported.add(name.replace(/\btype\b/, '').trim())
    const frozen: string[] = []
    const tag = /<([A-Z]\w*)((?:[^<>{}]|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})*)\/?>/g
    for (const m of code.matchAll(tag)) {
      const [, name, attrs] = m
      if (!imported.has(name) || HELD.has(`${path}:${name}`)) continue
      for (const [prop, handler] of Object.entries(HANDLERS)) {
        const set = new RegExp(`(?:^|\\s)${prop}(?=[\\s=/]|$)`).test(attrs)
        if (set && !handler.test(attrs))
          frozen.push(`<${name} ${attrs.replace(/\s+/g, ' ').trim()}>`)
      }
    }
    expect(frozen).toEqual([])
  })
})
