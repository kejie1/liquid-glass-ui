#!/usr/bin/env node
/**
 * Typechecks every example on the site as its own file, the way someone pastes it into an
 * app: `liquid-glass-elements` resolves to the source, nothing else from the stories exists.
 * Run from site/: `npm run check:examples`.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const site = fileURLToPath(new URL('..', import.meta.url))
const dir = join(site, '.examples')
rmSync(dir, { recursive: true, force: true })
mkdirSync(dir, { recursive: true })
execFileSync('node', ['scripts/generate.mjs'], {
  cwd: site,
  stdio: 'inherit',
  env: { ...process.env, EXAMPLES_OUT: join(dir, 'ex') },
})
writeFileSync(join(dir, 'css.d.ts'), "declare module '*.css'\n")
writeFileSync(
  join(dir, 'tsconfig.json'),
  JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'Bundler',
        jsx: 'react-jsx',
        lib: ['ES2022', 'DOM', 'DOM.Iterable'],
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        noUnusedLocals: true,
        isolatedModules: true,
        verbatimModuleSyntax: true,
        // One React: the library's (site/ has its own copy of the types).
        paths: {
          'liquid-glass-elements': ['../../src/index.ts'],
          react: ['../../node_modules/@types/react'],
          'react/*': ['../../node_modules/@types/react/*'],
        },
      },
      include: ['ex/*.tsx', 'css.d.ts'],
    },
    null,
    2,
  ),
)
execFileSync(join(site, '..', 'node_modules', '.bin', 'tsc'), ['-p', dir], { stdio: 'inherit' })
console.log('examples: every example typechecks on its own')
