import type { ReactNode } from 'react'
import { DocsLayout } from 'fumadocs-ui/layouts/notebook'
import { baseOptions } from '@/lib/layout.shared'
import { source } from '@/lib/source'

export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>
  children: ReactNode
}) {
  const { lang } = await params
  const base = baseOptions(lang)
  return (
    <DocsLayout tree={source.getPageTree(lang)} {...base} nav={{ ...base.nav, mode: 'top' }}>
      {children}
    </DocsLayout>
  )
}
