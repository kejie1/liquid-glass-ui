// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
// @ts-expect-error plain .mjs without types
import { hasDirective, needsClient, sourceFiles } from '../scripts/use-client.mjs'

// React Server Components: a module with hooks, context, Radix or event handlers must start
// with "use client", and a module that is a plain helper must not (a Server Component calls
// its functions directly; a "use client" module would only give it client references).
// `node scripts/use-client.mjs` adds the missing directives.
describe('"use client" directives', () => {
  const files: string[] = sourceFiles()
  it('finds the source files', () => {
    expect(files.length).toBeGreaterThan(100)
  })
  it.each(files)('%s', (path) => {
    const code = readFileSync(path, 'utf8')
    expect(hasDirective(code)).toBe(needsClient(code))
  })
  it('keeps the helpers a Server Component calls out of client modules', () => {
    for (const path of [
      'src/lib/cn.ts',
      'src/theme/accent.ts',
      'src/vendor/liqui/mode.ts',
      'src/components/DatePicker/date.ts',
      'src/components/Table/sort.ts',
      'src/components/Pagination/range.ts',
      'src/components/Button/variants.ts',
      'src/components/Badge/variants.ts',
      'src/utils.ts',
    ]) {
      expect(hasDirective(readFileSync(path, 'utf8')), path).toBe(false)
    }
  })
})
