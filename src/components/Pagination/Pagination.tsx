import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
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
  defaultPage?: number
  onPageChange?: (page: number) => void
  /** Pages shown on each side of the current one. */
  siblings?: number
  /** Pages always shown at each end. */
  boundaries?: number
  /** `full`: numbered pages in a glass capsule. `compact`: arrows around "3 of 12". */
  variant?: 'full' | 'compact'
  locale?: string
  labels?: Partial<PaginationLabels>
  disabled?: boolean
}

/** The page items to draw: numbers, and 'gap' for an ellipsis. */
export function paginationRange(page: number, count: number, siblings = 1, boundaries = 1) {
  const total = boundaries * 2 + siblings * 2 + 3
  if (count <= total) return Array.from({ length: count }, (_, i) => i + 1) as (number | 'gap')[]
  const start = Math.max(
    Math.min(page - siblings, count - boundaries - siblings * 2 - 1),
    boundaries + 2,
  )
  const end = Math.min(
    Math.max(page + siblings, boundaries + siblings * 2 + 2),
    count - boundaries - 1,
  )
  const items: (number | 'gap')[] = []
  for (let i = 1; i <= boundaries; i++) items.push(i)
  items.push(start > boundaries + 2 ? 'gap' : boundaries + 1)
  for (let i = start; i <= end; i++) items.push(i)
  items.push(end < count - boundaries - 1 ? 'gap' : count - boundaries)
  for (let i = count - boundaries + 1; i <= count; i++) items.push(i)
  return items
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
      className={cn('lg-pagination', className)}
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
