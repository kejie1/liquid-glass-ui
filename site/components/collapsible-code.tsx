'use client'
import { useId, useState, type ReactNode } from 'react'

const WORDS = {
  en: { expand: 'Expand', collapse: 'Collapse' },
  zh: { expand: '展开', collapse: '收起' },
}

/** A long source file, folded to its first lines until the reader expands it (as on shadcn/ui). */
export function CollapsibleCode({
  lang = 'en',
  children,
}: {
  lang?: 'en' | 'zh'
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const w = WORDS[lang]
  return (
    <div className="relative my-4 [&_figure]:my-0">
      <div id={id} className={open ? '' : 'max-h-44 overflow-hidden [&_pre]:overflow-hidden'}>
        {children}
      </div>
      {!open && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 rounded-b-xl bg-gradient-to-b from-transparent to-fd-background" />
      )}
      <div
        className={
          open ? 'mt-2 flex justify-center' : 'absolute inset-x-0 bottom-3 flex justify-center'
        }
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg border bg-fd-secondary px-3 py-1 text-xs font-medium text-fd-secondary-foreground shadow-sm hover:bg-fd-accent"
        >
          {open ? w.collapse : w.expand}
        </button>
      </div>
    </div>
  )
}
