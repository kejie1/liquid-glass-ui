const decimalsOf = (n: number) => (String(n).split('.')[1] ?? '').length

export function clampNumber(next: number, min: number, max: number) {
  return Math.min(max, Math.max(min, next))
}

/**
 * Move `from` by `direction` steps and clamp, rounding to the precision of the inputs so
 * 0.1 + 0.2 lands on 0.3, not 0.30000000000000004.
 */
export function stepNumber(
  from: number,
  direction: number,
  step: number,
  min: number,
  max: number,
) {
  const decimals = Math.min(12, Math.max(decimalsOf(step), decimalsOf(from)))
  return clampNumber(Number((from + direction * step).toFixed(decimals)), min, max)
}
