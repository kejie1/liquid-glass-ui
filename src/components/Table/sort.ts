import type { TableSortDirection } from './Table'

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
