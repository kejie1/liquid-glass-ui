#!/usr/bin/env node
/**
 * Puts the GitHub Pages artifact together: the docs site at the root, Storybook under
 * storybook/, and the shadcn registry and llms files at the root under the URLs they always had.
 *
 *   node site/scripts/assemble.mjs [out=_site]
 *
 * Needs site/out (npm run build --prefix site), storybook-static (npm run build-storybook) and
 * generated/site (npm run site-files, which build-storybook runs first).
 */
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../..', import.meta.url))
const out = resolve(process.argv[2] ?? join(root, '_site'))
const need = (p, how) => {
  if (!existsSync(join(root, p))) {
    console.error(`assemble: ${p} is missing (${how})`)
    process.exit(1)
  }
}
need('site/out/index.html', 'npm run build --prefix site')
need('storybook-static/index.html', 'npm run build-storybook')
need('generated/site/r/registry.json', 'npm run site-files')

rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
cpSync(join(root, 'site/out'), out, { recursive: true })
cpSync(join(root, 'storybook-static'), join(out, 'storybook'), { recursive: true })
// Storybook carries its own copy of these; the root ones are the published URLs.
for (const p of ['r', 'llms.txt', 'llms-full.txt'])
  rmSync(join(out, 'storybook', p), { recursive: true, force: true })
cpSync(join(root, 'generated/site'), out, { recursive: true })
for (const p of [
  'index.html',
  'r/registry.json',
  'r/button.json',
  'llms.txt',
  'llms-full.txt',
  'storybook/index.html',
  'en/docs/index.html',
  'zh/docs/index.html',
])
  if (!existsSync(join(out, p))) {
    console.error(`assemble: ${p} is missing from the artifact`)
    process.exit(1)
  }
console.log(`assemble: ${out}`)
