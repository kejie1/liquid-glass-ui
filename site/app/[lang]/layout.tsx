import type { ReactNode } from 'react'
import { i18nProvider } from 'fumadocs-ui/i18n'
import { Provider } from '@/components/provider'
import { translations } from '@/lib/layout.shared'
import { i18n } from '@/lib/i18n'
import { BASE_PATH } from '@/lib/site'

export const metadata = { icons: { icon: `${BASE_PATH}/favicon.svg` } }
import '../global.css'

export function generateStaticParams() {
  return i18n.languages.map((lang) => ({ lang }))
}

export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>
  children: ReactNode
}) {
  const { lang } = await params
  return (
    <html lang={lang === 'zh' ? 'zh-CN' : 'en'} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Provider i18n={i18nProvider(translations, lang)}>{children}</Provider>
      </body>
    </html>
  )
}
