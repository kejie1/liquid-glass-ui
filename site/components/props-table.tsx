import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ReactNode } from 'react'
import { TypeTable } from 'fumadocs-ui/components/type-table'
import { inline } from '@/lib/inline'

interface Row {
  name: string
  origin?: string
  required?: boolean
  type: string
  default?: string
  en: string
  zh: string
}
interface PropsFile {
  exports: { name: string; rows: Row[] }[]
}

/** `aria-*` after the component's own props, `data-*` last; A–Z (case-insensitive) in each group. */
const group = (name: string) => (name.startsWith('aria-') ? 1 : name.startsWith('data-') ? 2 : 0)
function byProp(a: Row, b: Row) {
  return (
    group(a.name) - group(b.name) ||
    a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }) ||
    a.name.localeCompare(b.name, 'en')
  )
}

/**
 * One export's props, from generated/props/<Folder>.json (`npm run docs:props` in the
 * repository: the English JSDoc in src/, the Chinese in i18n/props).
 */
export function PropsTable({
  folder,
  name,
  lang = 'en',
}: {
  folder: string
  name: string
  lang?: 'en' | 'zh'
}) {
  const file = join(process.cwd(), '..', 'generated/props', `${folder}.json`)
  const data = JSON.parse(readFileSync(file, 'utf8')) as PropsFile
  const rows = [...(data.exports.find((e) => e.name === name)?.rows ?? [])].sort(byProp)
  const type: Record<
    string,
    { type: ReactNode; description?: ReactNode; default?: ReactNode; required?: boolean }
  > = {}
  for (const r of rows)
    type[r.name] = {
      type: r.type,
      description: inline(r[lang] || r.en),
      default: r.default,
      required: r.required,
    }
  return <TypeTable type={type} />
}
