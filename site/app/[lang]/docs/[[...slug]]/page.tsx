import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/notebook/page'
import type { ComponentProps } from 'react'
import Link from 'fumadocs-core/link'
import { createRelativeLink } from 'fumadocs-ui/mdx'
import { getMDXComponents } from '@/components/mdx'
import { source } from '@/lib/source'
import { inline, plain } from '@/lib/inline'
import { GITHUB, SITE } from '@/lib/site'

type Params = Promise<{ lang: string; slug?: string[] }>

export default async function Page({ params }: { params: Params }) {
  const { lang, slug } = await params
  const page = source.getPage(slug, lang)
  if (!page) notFound()
  const { body: MDX, toc } = await page.data.load()
  const Relative = createRelativeLink(source, page)
  return (
    <DocsPage toc={toc} full={page.data.full}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{inline(page.data.description ?? '')}</DocsDescription>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            a: function DocsLink(props: ComponentProps<'a'>) {
              // `/docs/...` in the content is the page in the current language.
              if (props.href?.startsWith('/docs'))
                return <Link {...props} href={`/${lang}${props.href}`} />
              return <Relative {...props} />
            },
          })}
        />
      </DocsBody>
    </DocsPage>
  )
}

export function generateStaticParams() {
  return source.generateParams('slug', 'lang')
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params
  const page = source.getPage(slug, lang)
  if (!page) notFound()
  const title = `${page.data.title} · Liquid Glass UI`
  const description = plain(page.data.description)
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      siteName: 'Liquid Glass UI',
      locale: lang === 'zh' ? 'zh_CN' : 'en_US',
      url: `${SITE}${page.url}/`,
    },
    twitter: { card: 'summary', title, description },
    other: { 'source-repository': GITHUB },
  }
}
