'use client'
import { forwardRef, type HTMLAttributes } from 'react'
import { cx } from '../../lib/cx'
import { paginationRange } from './range'
import { useControllableState } from '../../lib/use-controllable'
import { GlassSurface } from '../GlassSurface'

export interface PaginationLabels {
  /** Name of the navigation landmark. */
  nav: string
  previous: string
  next: string
  /** Accessible name of a page button. */
  page: (page: number) => string
  /** The compact summary, e.g. "3 of 12". */
  summary: (page: number, count: number) => string
}

const EN: PaginationLabels = {
  nav: 'Pagination',
  previous: 'Previous page',
  next: 'Next page',
  page: (p) => `Page ${p}`,
  summary: (p, c) => `${p} of ${c}`,
}
const ZH: PaginationLabels = {
  nav: '分页',
  previous: '上一页',
  next: '下一页',
  page: (p) => `第 ${p} 页`,
  summary: (p, c) => `第 ${p} / ${c} 页`,
}

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Number of pages (at least 1). */
  count: number
  /** Current page, 1-based (controlled). */
  page?: number
  /**
   * The initial page, from 1 (uncontrolled).
   * @default 1
   */
  defaultPage?: number
  /** Called with the new page. */
  onPageChange?: (page: number) => void
  /**
   * Pages shown on each side of the current one.
   * @default 1
   */
  siblings?: number
  /**
   * Pages always shown at each end.
   * @default 1
   */
  boundaries?: number
  /**
   * `full`: numbered pages in a glass capsule. `compact`: arrows around "3 of 12".
   * @default 'full'
   */
  variant?: 'full' | 'compact'
  /** Language of the default text: Chinese for a locale starting with `zh`, else English. */
  locale?: string
  /** Replaces the default text (previous, next, the pages' accessible names and so on). */
  labels?: Partial<PaginationLabels>
  /**
   * Disables every button.
   * @default false
   */
  disabled?: boolean
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d={dir === 'left' ? 'M10 3.5 5.5 8l4.5 4.5' : 'm6 3.5 4.5 4.5L6 12.5'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Page navigation in a glass capsule: chevrons at the ends, the current page an accent disc.
 * The ellipsis is not a button; ←/→ are not trapped, every page is a plain Tab stop.
 */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    count: countProp,
    page: pageProp,
    defaultPage = 1,
    onPageChange,
    siblings = 1,
    boundaries = 1,
    variant = 'full',
    locale = 'en-US',
    labels: labelsProp,
    disabled = false,
    className,
    ...props
  },
  ref,
) {
  const labels = { ...(/^zh\b/i.test(locale) ? ZH : EN), ...labelsProp }
  const count = Math.max(1, Math.floor(countProp))
  const [rawPage, setPage] = useControllableState(pageProp, defaultPage, onPageChange)
  const page = Math.min(count, Math.max(1, rawPage))
  const go = (p: number) => {
    if (!disabled && p >= 1 && p <= count && p !== page) setPage(p)
  }
  return (
    <nav
      ref={ref}
      aria-label={labels.nav}
      className={cx('lg-pagination', className)}
      data-variant={variant}
      {...props}
    >
      <GlassSurface
        radius="pill"
        material="regular"
        elevation="raised"
        specular="edge"
        className="lg-pagination-bar"
      >
        <button
          type="button"
          className="lg-pagination-btn lg-pagination-step"
          aria-label={labels.previous}
          disabled={disabled || page <= 1}
          onClick={() => go(page - 1)}
        >
          <Chevron dir="left" />
        </button>
        {variant === 'compact' ? (
          <span className="lg-pagination-summary" aria-live="polite">
            {labels.summary(page, count)}
          </span>
        ) : (
          <ul className="lg-pagination-list">
            {paginationRange(page, count, siblings, boundaries).map((item, i) =>
              item === 'gap' ? (
                <li key={`gap-${i}`} className="lg-pagination-gap" aria-hidden="true">
                  …
                </li>
              ) : (
                <li key={item}>
                  <button
                    type="button"
                    className="lg-pagination-btn lg-pagination-page"
                    aria-label={labels.page(item)}
                    aria-current={item === page ? 'page' : undefined}
                    disabled={disabled}
                    onClick={() => go(item)}
                  >
                    {item}
                  </button>
                </li>
              ),
            )}
          </ul>
        )}
        <button
          type="button"
          className="lg-pagination-btn lg-pagination-step"
          aria-label={labels.next}
          disabled={disabled || page >= count}
          onClick={() => go(page + 1)}
        >
          <Chevron dir="right" />
        </button>
      </GlassSurface>
    </nav>
  )
})

export { paginationRange } from './range'
