'use client'
import { useEffect, useRef, type KeyboardEvent } from 'react'
import { cx } from '../../lib/cx'
import { useIsomorphicLayoutEffect } from '../../lib/use-isomorphic-layout-effect'

export interface WheelOption<T extends string | number = string | number> {
  value: T
  label: string
}

export interface WheelProps<T extends string | number = string | number> {
  /** The choices, top to bottom: `{ value, label }`. */
  options: readonly WheelOption<T>[]
  /** The selected option's `value` (controlled). */
  value: T
  /** Called with an option's `value` when the wheel settles on it (scrolled or moved with the keys). */
  onValueChange: (value: T) => void
  /** Accessible name of the column, e.g. "Hour". */
  'aria-label': string
  /**
   * Rows shown (odd): 5 like the iOS wheel, 3 when space is short.
   * @default 5
   */
  rows?: 3 | 5
  /** Extra classes for the wheel. */
  className?: string
  /** Disables the wheel: out of the tab order and `aria-disabled`. */
  disabled?: boolean
}

/** Height of one row, px (kept in step with `.lg-wheel` in the stylesheet). */
export const WHEEL_ROW = 32

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * One column of the iOS picker wheel. It scrolls (touch, trackpad, mouse wheel) and snaps to a
 * row; the row in the middle band is the value. For assistive technology and the keyboard it is
 * a spin button: Up/Down step, PageUp/PageDown step by five, Home/End go to the ends.
 */
export function Wheel<T extends string | number>({
  options,
  value,
  onValueChange,
  rows = 5,
  className,
  disabled,
  'aria-label': ariaLabel,
}: WheelProps<T>) {
  const ref = useRef<HTMLDivElement>(null)
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null)
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  )
  const mounted = useRef(false)

  // Keep the scroll position on the value (instantly the first time).
  useIsomorphicLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const top = index * WHEEL_ROW
    if (Math.abs(el.scrollTop - top) < 1) return
    const smooth = mounted.current && !reducedMotion()
    if (smooth && typeof el.scrollTo === 'function') el.scrollTo({ top, behavior: 'smooth' })
    else el.scrollTop = top
    mounted.current = true
  }, [index])
  useEffect(() => {
    mounted.current = true
    return () => {
      if (settle.current) clearTimeout(settle.current)
    }
  }, [])

  const choose = (i: number) => {
    const next = options[Math.max(0, Math.min(options.length - 1, i))]
    if (next && next.value !== value) onValueChange(next.value)
  }

  // When the scrolling stops, the row in the middle becomes the value.
  const onScroll = () => {
    if (settle.current) clearTimeout(settle.current)
    settle.current = setTimeout(() => {
      const el = ref.current
      if (el) choose(Math.round(el.scrollTop / WHEEL_ROW))
    }, 110)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const steps: Record<string, number> = {
      ArrowUp: -1,
      ArrowDown: 1,
      PageUp: -5,
      PageDown: 5,
      Home: -Infinity,
      End: Infinity,
    }
    if (!(event.key in steps)) return
    event.preventDefault()
    const step = steps[event.key]
    choose(step === -Infinity ? 0 : step === Infinity ? options.length - 1 : index + step)
  }

  return (
    <div
      ref={ref}
      role="spinbutton"
      tabIndex={disabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-valuenow={index}
      aria-valuemin={0}
      aria-valuemax={options.length - 1}
      aria-valuetext={options[index]?.label}
      aria-disabled={disabled || undefined}
      className={cx('lg-wheel', className)}
      data-rows={rows}
      onScroll={onScroll}
      onKeyDown={onKeyDown}
    >
      {options.map((o, i) => (
        <div
          key={String(o.value)}
          aria-hidden="true"
          className="lg-wheel-item"
          data-selected={i === index ? '' : undefined}
          onClick={() => !disabled && choose(i)}
        >
          {o.label}
        </div>
      ))}
    </div>
  )
}
