import type { ReactNode } from 'react'

/** Inline Markdown in a description: `code`, **bold** and [links](url). */
export function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g
  let last = 0
  for (const m of text.matchAll(re)) {
    if (m.index > last) out.push(text.slice(last, m.index))
    if (m[1]) out.push(<code key={m.index}>{m[1]}</code>)
    else if (m[2]) out.push(<strong key={m.index}>{m[2]}</strong>)
    else
      out.push(
        <a key={m.index} href={m[4]}>
          {m[3]}
        </a>,
      )
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

/** The same Markdown as plain text, for `<meta name="description">`, Open Graph and search. */
export function plain(text = ''): string {
  return text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|[^\w*])\*([^*\n]+)\*/g, '$1$2')
    .replace(/!?\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\\([\\`*_{}[\]()#+\-.!<>])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}
