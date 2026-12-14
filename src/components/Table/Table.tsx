'use client'
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from 'react'
import { cx } from '../../lib/cx'
import { mergeRefs } from '../../lib/merge-refs'
import { Checkbox } from '../Checkbox'
import { nextSelection, selectAllState, toggleAllSelection } from './selection'

const useIsoLayoutEffect = typeof window === 'undefined' ? () => {} : useLayoutEffect

interface SelectionContextValue {
  selected: ReadonlySet<string>
  all: boolean | 'indeterminate'
  hasRows: boolean
  selectAllLabel: string
  register: (key: string) => () => void
  toggle: (key: string, range: boolean) => void
  toggleAll: () => void
}
const SelectionContext = createContext<SelectionContextValue | null>(null)
type Section = 'head' | 'body' | 'foot'
const SectionContext = createContext<Section | null>(null)

export type TableSortDirection = 'ascending' | 'descending' | 'none'

export interface TableProps extends HTMLAttributes<HTMLTableElement> {
  /** `grouped`: an inset rounded group on the content material, as in Settings. `plain`: edge
   * to edge rows with hairline separators, as in a Mail or Files list.
   * @default 'grouped'
   */
  variant?: 'grouped' | 'plain'
  /** Keep the header row visible while the body scrolls (needs `maxHeight`, or a scrolling
   * ancestor).
   * @default false
   */
  stickyHeader?: boolean
  /** Scroll the body inside the table at this height (CSS length or px). */
  maxHeight?: number | string
  /** Name of the scroll region, read when it takes focus. Defaults to the caption. */
  scrollLabel?: string
  /**
   * Row height: 52pt (`regular`, Settings rows) or 44pt (`compact`).
   * @default 'regular'
   */
  density?: 'regular' | 'compact'
  /** Rendered around the table, e.g. a caption above a grouped table. */
  containerClassName?: string
  /**
   * Add a checkbox column: one per body row that has a `value`, and a select-all checkbox in
   * the header (checked, mixed or clear). Shift-click (or Shift+Space) selects a range.
   * @default false
   */
  selectable?: boolean
  /** Selected row values (controlled). */
  selectedKeys?: readonly string[]
  /** Initially selected row values (uncontrolled). */
  defaultSelectedKeys?: readonly string[]
  /** Called with every selected row value, in the order the rows appear. */
  onSelectionChange?: (keys: string[]) => void
  /** Accessible name of the select-all checkbox. Default "Select all rows". */
  selectAllLabel?: string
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
    selectable = false,
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    selectAllLabel = 'Select all rows',
    children,
    ...props
  },
  ref,
) {
  const scrolls = maxHeight !== undefined
  const tableRef = useRef<HTMLTableElement>(null)
  const [inner, setInner] = useState<readonly string[]>(defaultSelectedKeys ?? [])
  const current = selectedKeys ?? inner
  const [rowKeys, setRowKeys] = useState<ReadonlySet<string>>(() => new Set())
  const anchor = useRef<string | null>(null)
  const latest = useRef({ current, controlled: selectedKeys !== undefined, onSelectionChange })
  useIsoLayoutEffect(() => {
    latest.current = { current, controlled: selectedKeys !== undefined, onSelectionChange }
  })

  const commit = useCallback((next: string[]) => {
    if (!latest.current.controlled) setInner(next)
    latest.current.current = next
    latest.current.onSelectionChange?.(next)
  }, [])
  // Row order is read from the DOM when needed, so sorting and filtering are respected.
  const order = useCallback(
    () =>
      Array.from(
        tableRef.current?.querySelectorAll<HTMLTableRowElement>(
          ':scope > tbody > tr[data-row-key]',
        ) ?? [],
        (row) => row.dataset.rowKey as string,
      ),
    [],
  )
  const register = useCallback((key: string) => {
    setRowKeys((prev) => new Set(prev).add(key))
    return () =>
      setRowKeys((prev) => {
        const next = new Set(prev)
        next.delete(key)
        return next
      })
  }, [])
  const toggle = useCallback(
    (key: string, range: boolean) => {
      commit(nextSelection(latest.current.current, order(), key, range ? anchor.current : null))
      anchor.current = key
    },
    [commit, order],
  )
  const toggleAll = useCallback(() => {
    commit(toggleAllSelection(latest.current.current, order()))
    anchor.current = null
  }, [commit, order])

  const selected = useMemo(() => new Set(current), [current])
  const selection = useMemo<SelectionContextValue | null>(
    () =>
      selectable
        ? {
            selected,
            all: selectAllState(selected, rowKeys),
            hasRows: rowKeys.size > 0,
            selectAllLabel,
            register,
            toggle,
            toggleAll,
          }
        : null,
    [selectable, selected, rowKeys, selectAllLabel, register, toggle, toggleAll],
  )

  return (
    <div
      className={cx('lg-table-wrap', variant === 'grouped' && 'lg-standard', containerClassName)}
      data-variant={variant}
      data-sticky={stickyHeader ? '' : undefined}
      data-density={density}
      style={scrolls ? { maxHeight } : undefined}
      // A scrolling region must be reachable from the keyboard (and named).
      tabIndex={scrolls ? 0 : undefined}
      role={scrolls ? 'region' : undefined}
      aria-label={scrolls ? (scrollLabel ?? props['aria-label']) : undefined}
    >
      <table
        ref={mergeRefs(ref, tableRef)}
        className={cx('lg-table', className)}
        data-selectable={selectable ? '' : undefined}
        {...props}
      >
        <SelectionContext.Provider value={selection}>{children}</SelectionContext.Provider>
      </table>
    </div>
  )
})

export const TableCaption = forwardRef<
  HTMLTableCaptionElement,
  HTMLAttributes<HTMLTableCaptionElement>
>(function TableCaption({ className, ...props }, ref) {
  return <caption ref={ref} className={cx('lg-table-caption', className)} {...props} />
})

export const TableHeader = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableHeader({ className, ...props }, ref) {
  return (
    <SectionContext.Provider value="head">
      <thead ref={ref} className={cx('lg-table-head', className)} {...props} />
    </SectionContext.Provider>
  )
})

export const TableBody = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableBody({ className, ...props }, ref) {
  return (
    <SectionContext.Provider value="body">
      <tbody ref={ref} className={cx('lg-table-body', className)} {...props} />
    </SectionContext.Provider>
  )
})

export const TableFooter = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableFooter({ className, ...props }, ref) {
  return (
    <SectionContext.Provider value="foot">
      <tfoot ref={ref} className={cx('lg-table-foot', className)} {...props} />
    </SectionContext.Provider>
  )
})

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  /** Draw the row as selected (accent wash). In a `selectable` table this follows the
   * selection; otherwise pair it with a checkbox cell for the semantics. */
  selected?: boolean
  /**
   * Highlight on hover and press, for rows that open something.
   * @default false
   */
  interactive?: boolean
  /** This row's key in a `selectable` table (`selectedKeys` holds these). Rows without one
   * get no checkbox. */
  value?: string
  /** Accessible name of the row's checkbox. Defaults to "Select" and the first cell's text. */
  selectLabel?: string
}

function stop(event: MouseEvent) {
  // Shift-click selects a range; keep it from selecting text as well.
  if (event.shiftKey) event.preventDefault()
}

function RowCheckbox({
  value,
  label,
  selection,
}: {
  value: string
  label: string
  selection: SelectionContextValue
}) {
  const shift = useRef(false)
  return (
    <td className="lg-table-td lg-table-select" data-align="start">
      <Checkbox
        aria-label={label}
        checked={selection.selected.has(value)}
        onMouseDown={stop}
        onKeyDown={(event: KeyboardEvent) => {
          if (event.key === ' ') shift.current = event.shiftKey
        }}
        onClick={(event) => {
          event.preventDefault()
          selection.toggle(value, event.shiftKey || shift.current)
          shift.current = false
        }}
      />
    </td>
  )
}

export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(function TableRow(
  { className, selected, interactive = false, value, selectLabel, children, ...props },
  ref,
) {
  const selection = useContext(SelectionContext)
  const section = useContext(SectionContext)
  const rowRef = useRef<HTMLTableRowElement>(null)
  const keyed = selection !== null && section === 'body' && value !== undefined
  const register = selection?.register
  useIsoLayoutEffect(() => {
    if (keyed && register) return register(value as string)
  }, [keyed, register, value])
  const [autoLabel, setAutoLabel] = useState<string | null>(null)
  useIsoLayoutEffect(() => {
    if (!keyed || selectLabel) return
    const text = rowRef.current?.cells[1]?.textContent?.trim()
    setAutoLabel(text ? `Select ${text}` : null)
  })
  const isSelected = selected ?? (keyed ? selection.selected.has(value as string) : false)

  let lead: ReactNode = null
  if (selection && section === 'head') {
    lead = (
      <th className="lg-table-th lg-table-select" scope="col" data-align="start">
        <Checkbox
          aria-label={selection.selectAllLabel}
          checked={selection.all}
          disabled={!selection.hasRows}
          onClick={(event) => {
            event.preventDefault()
            selection.toggleAll()
          }}
        />
      </th>
    )
  } else if (keyed) {
    lead = (
      <RowCheckbox
        value={value as string}
        label={selectLabel ?? autoLabel ?? 'Select row'}
        selection={selection}
      />
    )
  } else if (selection) {
    lead = <td className="lg-table-td lg-table-select" aria-hidden="true" />
  }

  return (
    <tr
      ref={mergeRefs(ref, rowRef)}
      className={cx('lg-table-row', className)}
      data-state={isSelected ? 'selected' : undefined}
      data-interactive={interactive ? '' : undefined}
      data-row-key={keyed ? value : undefined}
      {...props}
    >
      {lead}
      {children}
    </tr>
  )
})

export interface TableHeadProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
  /** Current sort of this column. Giving it (or `onSort`) makes the header a sort button. */
  sort?: TableSortDirection
  /** Called with the next direction: none → ascending → descending → ascending. */
  onSort?: (next: Exclude<TableSortDirection, 'none'>) => void
  /**
   * Alignment of the cell content: `start`, `center` or `end` (use `end` for numbers).
   * @default 'start'
   */
  align?: 'start' | 'center' | 'end'
  /** Content of the header cell. */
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
      className={cx('lg-table-th', className)}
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
  /**
   * Alignment of the cell content: `start`, `center` or `end` (use `end` for numbers).
   * @default 'start'
   */
  align?: 'start' | 'center' | 'end'
  /**
   * Secondary text colour, e.g. for dates and sizes.
   * @default false
   */
  muted?: boolean
}

export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(
  { className, align = 'start', muted = false, ...props },
  ref,
) {
  return (
    <td
      ref={ref}
      className={cx('lg-table-td', className)}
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
  // The checkbox column of a selectable table is spanned too.
  const extra = useContext(SelectionContext) ? 1 : 0
  return (
    <tr className="lg-table-empty-row">
      <td
        ref={ref}
        colSpan={colSpan + extra}
        className={cx('lg-table-empty', className)}
        {...props}
      />
    </tr>
  )
})

export { sortRows } from './sort'
