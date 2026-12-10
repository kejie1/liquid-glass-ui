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
