import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from 'react'
import { cn } from '../../lib/cn'

export type TableSortDirection = 'ascending' | 'descending' | 'none'

export interface TableProps extends HTMLAttributes<HTMLTableElement> {
  /** `grouped`: an inset rounded group on the content material, as in Settings. `plain`: edge
   * to edge rows with hairline separators, as in a Mail or Files list. */
  variant?: 'grouped' | 'plain'
  /** Keep the header row visible while the body scrolls (needs `maxHeight`, or a scrolling
   * ancestor). */
  stickyHeader?: boolean
  /** Scroll the body inside the table at this height (CSS length or px). */
  maxHeight?: number | string
  /** Name of the scroll region, read when it takes focus. Defaults to the caption. */
  scrollLabel?: string
  /** Row height: 52pt (`regular`, Settings rows) or 44pt (`compact`). */
  density?: 'regular' | 'compact'
  /** Rendered around the table, e.g. a caption above a grouped table. */
  containerClassName?: string
}

/**
 * A data table in the iOS list language: rows 44pt+, 17pt text, inset hairline separators.
 * Compose with TableHeader / TableBody / TableRow / TableHead / TableCell like plain HTML.
 */
export const Table = forwardRef<HTMLTableElement, TableProps>(function Table(
  {
    className,
    containerClassName,
    variant = 'grouped',
    stickyHeader = false,
    maxHeight,
    scrollLabel,
    density = 'regular',
    ...props
  },
  ref,
) {
  const scrolls = maxHeight !== undefined
  return (
    <div
      className={cn('lg-table-wrap', variant === 'grouped' && 'lg-standard', containerClassName)}
      data-variant={variant}
      data-sticky={stickyHeader ? '' : undefined}
      data-density={density}
      style={scrolls ? { maxHeight } : undefined}
      // A scrolling region must be reachable from the keyboard (and named).
      tabIndex={scrolls ? 0 : undefined}
      role={scrolls ? 'region' : undefined}
      aria-label={scrolls ? (scrollLabel ?? props['aria-label']) : undefined}
    >
      <table ref={ref} className={cn('lg-table', className)} {...props} />
    </div>
  )
})

export const TableCaption = forwardRef<
  HTMLTableCaptionElement,
  HTMLAttributes<HTMLTableCaptionElement>
>(function TableCaption({ className, ...props }, ref) {
  return <caption ref={ref} className={cn('lg-table-caption', className)} {...props} />
})

export const TableHeader = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableHeader({ className, ...props }, ref) {
  return <thead ref={ref} className={cn('lg-table-head', className)} {...props} />
})

export const TableBody = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableBody({ className, ...props }, ref) {
  return <tbody ref={ref} className={cn('lg-table-body', className)} {...props} />
})

export const TableFooter = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableFooter({ className, ...props }, ref) {
  return <tfoot ref={ref} className={cn('lg-table-foot', className)} {...props} />
})

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  /** Draw the row as selected (accent wash). Pair it with a checkbox cell for the semantics. */
  selected?: boolean
  /** Highlight on hover and press, for rows that open something. */
  interactive?: boolean
}

export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(function TableRow(
  { className, selected = false, interactive = false, ...props },
  ref,
) {
  return (
    <tr
      ref={ref}
      className={cn('lg-table-row', className)}
      data-state={selected ? 'selected' : undefined}
      data-interactive={interactive ? '' : undefined}
      {...props}
    />
  )
})

export interface TableHeadProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
  /** Current sort of this column. Giving it (or `onSort`) makes the header a sort button. */
  sort?: TableSortDirection
  /** Called with the next direction: none → ascending → descending → ascending. */
  onSort?: (next: Exclude<TableSortDirection, 'none'>) => void
  align?: 'start' | 'center' | 'end'
  children?: ReactNode
}

function SortIcon({ direction }: { direction: TableSortDirection }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="lg-table-sort-icon"
      data-direction={direction}
      aria-hidden="true"
    >
      <path
        d={
          direction === 'descending'
            ? 'M4 6.2 8 10l4-3.8'
            : direction === 'ascending'
              ? 'M4 9.8 8 6l4 3.8'
              : 'M5 6.5 8 3.8l3 2.7M5 9.5l3 2.7 3-2.7'
        }
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>(function TableHead(
  { className, sort, onSort, align = 'start', children, scope = 'col', ...props },
  ref,
) {
  const sortable = sort !== undefined || onSort !== undefined
  const direction = sort ?? 'none'
  return (
    <th
      ref={ref}
      scope={scope}
      className={cn('lg-table-th', className)}
      data-align={align}
      aria-sort={sortable ? direction : undefined}
      {...props}
    >
      {sortable ? (
        <button
          type="button"
          className="lg-table-sort"
          data-active={direction !== 'none' ? '' : undefined}
          onClick={() => onSort?.(direction === 'ascending' ? 'descending' : 'ascending')}
        >
          <span>{children}</span>
          <SortIcon direction={direction} />
        </button>
      ) : (
        children
      )}
    </th>
  )
})

export interface TableCellProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
  align?: 'start' | 'center' | 'end'
  /** Secondary text colour, e.g. for dates and sizes. */
  muted?: boolean
}

export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(
  { className, align = 'start', muted = false, ...props },
  ref,
) {
  return (
    <td
      ref={ref}
      className={cn('lg-table-td', className)}
      data-align={align}
      data-muted={muted ? '' : undefined}
      {...props}
    />
  )
})

export interface TableEmptyProps extends TdHTMLAttributes<HTMLTableCellElement> {
  /** Number of columns to span. */
  colSpan: number
}

/** A body row holding an empty state (e.g. <Empty>) across every column. */
export const TableEmpty = forwardRef<HTMLTableCellElement, TableEmptyProps>(function TableEmpty(
  { className, colSpan, ...props },
  ref,
) {
  return (
    <tr className="lg-table-empty-row">
      <td ref={ref} colSpan={colSpan} className={cn('lg-table-empty', className)} {...props} />
    </tr>
  )
})

/** Sort helper: returns a sorted copy by `key`, comparing numbers, dates and text (locale aware). */
export function sortRows<T>(
  rows: readonly T[],
  key: keyof T,
  direction: TableSortDirection,
  locale?: string,
) {
  if (direction === 'none') return [...rows]
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' })
  const sign = direction === 'ascending' ? 1 : -1
  return [...rows].sort((a, b) => {
    const x = a[key] as unknown
    const y = b[key] as unknown
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign
    if (x instanceof Date && y instanceof Date) return (x.getTime() - y.getTime()) * sign
    return collator.compare(String(x ?? ''), String(y ?? '')) * sign
  })
}
