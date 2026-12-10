/**
 * Selection arithmetic for Table, pure so it can be tested and used on the server.
 * Keys are row values; `order` is the rows' current order on screen.
 */

/**
 * Toggle `key`. With an `anchor` (Shift), every row from the anchor to `key` takes the state
 * `key` toggles to. The result follows `order`, then any selected keys not on screen.
 */
export function nextSelection(
  current: readonly string[],
  order: readonly string[],
  key: string,
  anchor: string | null = null,
): string[] {
  const set = new Set(current)
  const on = !set.has(key)
  const from = anchor === null ? -1 : order.indexOf(anchor)
  const to = order.indexOf(key)
  if (from >= 0 && to >= 0) {
    const [a, b] = from < to ? [from, to] : [to, from]
    for (let i = a; i <= b; i++) {
      if (on) set.add(order[i])
      else set.delete(order[i])
    }
  } else if (on) set.add(key)
  else set.delete(key)
  return ordered(set, order)
}

/** Select every row on screen, or clear them all when they are already all selected. Keys
 * selected but not on screen (filtered out, another page) are kept. */
export function toggleAllSelection(current: readonly string[], order: readonly string[]) {
  const set = new Set(current)
  const all = order.length > 0 && order.every((k) => set.has(k))
  for (const k of order) {
    if (all) set.delete(k)
    else set.add(k)
  }
  return ordered(set, order)
}

/** The select-all checkbox: true when every row is selected, mixed when some are. */
export function selectAllState(
  selected: ReadonlySet<string>,
  rows: Iterable<string>,
): boolean | 'indeterminate' {
  let total = 0
  let on = 0
  for (const k of rows) {
    total++
    if (selected.has(k)) on++
  }
  if (total === 0 || on === 0) return false
  return on === total ? true : 'indeterminate'
}

function ordered(set: Set<string>, order: readonly string[]) {
  const out = order.filter((k) => set.has(k))
  for (const k of set) if (!order.includes(k)) out.push(k)
  return out
}
