import type { Metadata } from 'next'
import frames from '@/lib/generated/frames.json'
import { FramedStory } from '@/components/preview'
import { i18n } from '@/lib/i18n'

// One page per story that opens itself (see ComponentPreview's `frame`), shown in an iframe.
export function generateStaticParams() {
  return i18n.languages.flatMap((lang) =>
    (frames as { file: string; story: string }[]).map((f) => ({
      lang,
      id: [...f.file.split('/'), f.story],
    })),
  )
}

export const metadata: Metadata = { robots: { index: false } }

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string; id: string[] }>
}) {
  const { lang, id } = await params
  const story = id[id.length - 1]
  const file = id.slice(0, -1).join('/')
  return <FramedStory file={file} story={story} lang={lang === 'zh' ? 'zh' : 'en'} />
}
