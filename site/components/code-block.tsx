'use client'
import { useState, type ComponentProps, type MouseEvent, type ReactNode } from 'react'
import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock'
import { useI18n } from 'fumadocs-ui/contexts/i18n'
import { Button } from '@lg/components/Button'
import { Lite } from './chrome'

const WORDS = {
  en: { copy: 'Copy code', copied: 'Copied' },
  zh: { copy: '复制代码', copied: '已复制' },
}

function CopyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="8" y="8" width="12" height="12" rx="3" />
      <path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" />
    </svg>
  )
}
function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}

/** The copy button of a code block: a glass icon Button from the library. */
function CopyAction({ className }: { className?: string; children?: ReactNode }) {
  const { locale } = useI18n()
  const w = WORDS[locale === 'zh' ? 'zh' : 'en']
  const [copied, setCopied] = useState(false)
  const copy = (event: MouseEvent<HTMLButtonElement>) => {
    const pre = event.currentTarget.closest('figure')?.querySelector('pre')
    if (!pre) return
    const clone = pre.cloneNode(true) as HTMLElement
    clone.querySelectorAll('.nd-copy-ignore').forEach((node) => node.replaceWith('\n'))
    void navigator.clipboard?.writeText(clone.textContent ?? '').then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }
  return (
    <div className={['site-code-actions', className].filter(Boolean).join(' ')}>
      <Lite>
        <Button
          size="icon-sm"
          aria-label={copied ? w.copied : w.copy}
          title={w.copy}
          data-checked={copied || undefined}
          onClick={copy}
          className="site-code-copy"
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
        </Button>
      </Lite>
      <span className="sr-only" aria-live="polite">
        {copied ? w.copied : ''}
      </span>
    </div>
  )
}

export function DocsPre(props: ComponentProps<'pre'>) {
  return (
    <CodeBlock {...(props as ComponentProps<typeof CodeBlock>)} Actions={CopyAction}>
      <Pre>{props.children}</Pre>
    </CodeBlock>
  )
}
