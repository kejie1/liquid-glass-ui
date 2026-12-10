// Which source files need the "use client" directive (React Server Components, Next.js App
// Router). Shared by the codemod below, the unit test that guards it and the manifest.
//
//   node scripts/use-client.mjs          add the directive to files that need it
//   node scripts/use-client.mjs --check  list files whose directive is missing or superfluous
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('..', import.meta.url))

export const DIRECTIVE = `'use client'`
const HAS_DIRECTIVE = /^\s*(?:\/\*[\s\S]*?\*\/\s*|\/\/[^\n]*\n\s*)*['"]use client['"];?/

/**
 * Hooks, context, Radix (client-only primitives) and event handlers. Browser globals alone do
 * not count: helpers guard them (`typeof window`) and are called from effects or on the client.
 */
const NEEDS_CLIENT =
  /\buse[A-Z]\w*\s*[(<]|import\s*\{[^}]*\buse[A-Z]\w*[^}]*\}\s*from 'react'|\bcreateContext\b|\bReact\.use\w+|from '@radix-ui\/|\bon[A-Z]\w*=/

const stripComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

export function needsClient(code) {
  return NEEDS_CLIENT.test(stripComments(code))
}
export const hasDirective = (code) => HAS_DIRECTIVE.test(code)

/** Library source files (no tests, stories, docs or the test setup). */
export function sourceFiles() {
  const walk = (d) =>
    readdirSync(join(root, d)).flatMap((n) => {
      const p = `${d}/${n}`
      return statSync(join(root, p)).isDirectory() ? walk(p) : [p]
    })
  return walk('src').filter(
    (p) =>
      /\.tsx?$/.test(p) &&
      !/\.(test|stories)\.tsx?$/.test(p) &&
      !/^src\/(docs|test|stories)\//.test(p) &&
      !p.endsWith('.d.ts'),
  )
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check')
  let bad = 0
  for (const p of sourceFiles()) {
    const path = join(root, p)
    const code = readFileSync(path, 'utf8')
    const needs = needsClient(code)
    const has = hasDirective(code)
    if (needs && !has) {
      bad++
      if (check) console.log(`missing "use client": ${p}`)
      else writeFileSync(path, `${DIRECTIVE}\n${code}`)
    } else if (!needs && has) {
      bad++
      console.log(`superfluous "use client": ${p}`)
    }
  }
  if (check && bad) process.exit(1)
  console.log(check ? 'use client directives are correct.' : `Updated ${bad} files.`)
}
