// @vitest-environment node
// A minifier keeps only the last of `backdrop-filter` / `-webkit-backdrop-filter` when both say the
// same thing. With the standard one first, the built CSS (and an app that minifies the copied
// stylesheet) kept only the prefixed one, which Chromium and Firefox ignore: .lg-standard (Card,
// Accordion, List, grouped Table, Empty) lost its blur. scripts/styles-check.mjs checks the built
// dist/styles.css the same way.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : [],
  )

function unorderedRules(source: string) {
  const text = source.replace(/\/\*[\s\S]*?\*\//g, '')
  const bad: string[] = []
  for (const m of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const props = m[2]
      .split(';')
      .map((d) => d.split(':')[0].trim().toLowerCase())
      .filter(Boolean)
    const prefixed = props.lastIndexOf('-webkit-backdrop-filter')
    if (prefixed >= 0 && props.lastIndexOf('backdrop-filter') < prefixed) bad.push(m[1].trim())
  }
  return bad
}

describe('backdrop-filter order', () => {
  it('finds a rule with the standard property first', () => {
    expect(
      unorderedRules('.a { backdrop-filter: blur(1px); -webkit-backdrop-filter: blur(1px); }'),
    ).toEqual(['.a'])
    expect(unorderedRules('.b { -webkit-backdrop-filter: none; }')).toEqual(['.b'])
    expect(
      unorderedRules('.c { -webkit-backdrop-filter: blur(1px); backdrop-filter: blur(1px); }'),
    ).toEqual([])
  })

  const files = walk('src')
  it.each(files)('%s puts -webkit-backdrop-filter before the standard one', (file) => {
    expect(unorderedRules(readFileSync(file, 'utf8'))).toEqual([])
  })
})
