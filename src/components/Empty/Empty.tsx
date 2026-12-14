import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react'
import { cx } from '../../lib/cx'

export interface EmptyProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** A large glyph above the title (an SF Symbol-like SVG, drawn in the secondary colour). */
  icon?: ReactNode
  /** The title (required); its element is set by `headingAs`, h2 by default. */
  title: ReactNode
  /** Secondary text under the title. */
  description?: ReactNode
  /** Buttons under the text, e.g. a plain "Clear Search" or a prominent "New Note". */
  actions?: ReactNode
  /** Heading element of the title. Defaults to h2. */
  headingAs?: ElementType
  /**
   * `plain` sits on the page; `card` puts it on the content material.
   * @default 'plain'
   */
  variant?: 'plain' | 'card'
}

/**
 * iOS ContentUnavailableView: a centred glyph, a bold title, a secondary description and
 * optional actions, for empty lists, no search results and offline states.
 */
export const Empty = forwardRef<HTMLDivElement, EmptyProps>(function Empty(
  {
    icon,
    title,
    description,
    actions,
    headingAs: Heading = 'h2',
    variant = 'plain',
    className,
    ...props
  },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx('lg-empty', variant === 'card' && 'lg-standard', className)}
      data-variant={variant}
      {...props}
    >
      {icon ? (
        <div className="lg-empty-icon" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <Heading className="lg-empty-title">{title}</Heading>
      {description ? <p className="lg-empty-description">{description}</p> : null}
      {actions ? <div className="lg-empty-actions">{actions}</div> : null}
    </div>
  )
})

/** The magnifying glass of the search variant. */
export function EmptySearchIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none">
      <circle cx="21" cy="21" r="13" stroke="currentColor" strokeWidth="4" />
      <path d="m31 31 10 10" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  )
}

export interface EmptySearchProps extends Omit<EmptyProps, 'title' | 'icon'> {
  /** The query that found nothing. */
  query?: string
  /**
   * Language of the default text: Chinese for a locale starting with `zh`, else English. Defaults
   * to `en-US`.
   */
  locale?: string
}

/** `ContentUnavailableView.search`: "No Results for “query”" with the standard hint. */
export const EmptySearch = forwardRef<HTMLDivElement, EmptySearchProps>(function EmptySearch(
  { query, locale = 'en-US', description, ...props },
  ref,
) {
  const zh = /^zh\b/i.test(locale)
  const title = zh
    ? query
      ? `没有“${query}”的结果`
      : '无结果'
    : query
      ? `No Results for “${query}”`
      : 'No Results'
  return (
    <Empty
      ref={ref}
      icon={<EmptySearchIcon />}
      title={title}
      description={
        description ??
        (zh ? '请检查拼写或尝试新的搜索。' : 'Check the spelling or try a new search.')
      }
      {...props}
    />
  )
})
