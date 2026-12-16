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
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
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
// Pages that moved keep their old URLs: a static redirect (with the reader's #anchor, if any).
const MOVED = { 'docs/nextjs': ['docs/installation/', '#nextjs'] }
for (const lang of ['en', 'zh'])
  for (const [from, [to, anchor]] of Object.entries(MOVED)) {
    const target = `${'../'.repeat(from.split('/').length)}${to}`
    mkdirSync(join(out, lang, from), { recursive: true })
    writeFileSync(
      join(out, lang, from, 'index.html'),
      `<!doctype html>
<html lang="${lang === 'zh' ? 'zh-CN' : 'en'}">
  <head>
    <meta charset="utf-8" />
    <title>Liquid Glass UI</title>
    <meta name="robots" content="noindex" />
    <link rel="canonical" href="${target}${anchor}" />
    <script>location.replace(${JSON.stringify(target)} + (location.hash || ${JSON.stringify(anchor)}))</script>
    <noscript><meta http-equiv="refresh" content="0; url=${target}${anchor}" /></noscript>
  </head>
  <body><a href="${target}${anchor}">${target}${anchor}</a></body>
</html>
`,
    )
  }
// The same moves without a language (/docs/nextjs/): the reader's language, as the root picks it
// (the one chosen before, else the browser's, else English).
for (const [from, [to, anchor]] of Object.entries(MOVED)) {
  const up = '../'.repeat(from.split('/').length)
  mkdirSync(join(out, from), { recursive: true })
  writeFileSync(
    join(out, from, 'index.html'),
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Liquid Glass UI</title>
    <meta name="robots" content="noindex" />
    <script>
      ;(function () {
        var lang = null
        try {
          lang = localStorage.getItem('lg-docs-locale')
        } catch (e) {}
        if (lang !== 'zh' && lang !== 'en') lang = /^zh\\b/i.test(navigator.language) ? 'zh' : 'en'
        location.replace(${JSON.stringify(up)} + lang + '/' + ${JSON.stringify(to)} + (location.hash || ${JSON.stringify(anchor)}))
      })()
    </script>
    <noscript><meta http-equiv="refresh" content="0; url=${up}en/${to}${anchor}" /></noscript>
  </head>
  <body><a href="${up}en/${to}${anchor}">${up}en/${to}${anchor}</a></body>
</html>
`,
  )
}
for (const p of [
  'index.html',
  'docs/nextjs/index.html',
  'en/docs/nextjs/index.html',
  'zh/docs/nextjs/index.html',
  'r/registry.json',
  'r/button.json',
  'llms.txt',
  'llms-full.txt',
  'storybook/index.html',
  'en/index.html',
  'zh/index.html',
  'en/docs/index.html',
  'zh/docs/index.html',
])
  if (!existsSync(join(out, p))) {
    console.error(`assemble: ${p} is missing from the artifact`)
    process.exit(1)
  }
console.log(`assemble: ${out}`)
