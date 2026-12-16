import type { Metadata } from 'next'
import { Landing } from '@/components/landing'
import { GITHUB, SITE } from '@/lib/site'

type Params = Promise<{ lang: string }>

export default async function Home({ params }: { params: Params }) {
  const { lang } = await params
  return <Landing lang={lang === 'zh' ? 'zh' : 'en'} />
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params
  const zh = lang === 'zh'
  const title = zh
    ? 'Liquid Glass UI · React 液态玻璃组件库'
    : 'Liquid Glass UI · Apple Liquid Glass components for React'
  const description = zh
    ? 'Apple 液态玻璃（iOS 26 / macOS Tahoe）风格的 React 组件，基于 Radix UI 原语构建，兼容 shadcn CLI 和 registry。'
    : 'Apple Liquid Glass (iOS 26 / macOS Tahoe) components for React, built on Radix UI primitives, compatible with the shadcn CLI and registry.'
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      siteName: 'Liquid Glass UI',
      url: `${SITE}/${lang}/`,
    },
    twitter: { card: 'summary', title, description },
    other: { 'source-repository': GITHUB },
  }
}
