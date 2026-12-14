'use client'
import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react'
import { cx } from '../../lib/cx'

export interface MeterProps extends HTMLAttributes<HTMLDivElement> {
  /** The current value (required). */
  value: number
  /** The minimum. Defaults to 0. */
  min?: number
  /** The maximum. Defaults to 100. */
  max?: number
  /**
   * Upper bound of the low range (as `low` on `<meter>`); without `low` and `high` the bar uses the
   * accent.
   */
  low?: number
  /**
   * Lower bound of the high range (as `high` on `<meter>`). `low` and `high` split the scale into
   * three ranges; the nearer the value's range is to `optimum`, the better: the same range is
   * green, the next one orange, two away red.
   */
  high?: number
  /** The best value, which decides which range is good; defaults to halfway between `min` and `max`. */
  optimum?: number
  /** Label at the top left. */
  label?: ReactNode
  /** Text at the trailing end of the label row and for assistive tech, e.g. "38 GB of 64 GB". */
  valueText?: string
}

type Tone = 'accent' | 'good' | 'fair' | 'poor'

function toneOf(
  value: number,
  min: number,
  max: number,
  low?: number,
  high?: number,
  optimum?: number,
): Tone {
  if (low === undefined && high === undefined) return 'accent'
  const lo = low ?? min
  const hi = high ?? max
  const region = (n: number) => (n < lo ? 0 : n > hi ? 2 : 1)
  const best = region(optimum ?? (min + max) / 2)
  const distance = Math.abs(region(value) - best)
  return distance === 0 ? 'good' : distance === 1 ? 'fair' : 'poor'
}

/**
 * A reading, not progress: a flat track whose fill changes colour by range (green, orange, red)
 * the way <meter> does with low/high/optimum.
 */
export const Meter = forwardRef<HTMLDivElement, MeterProps>(function Meter(
  {
    className,
    value,
    min = 0,
    max = 100,
    low,
    high,
    optimum,
    label,
    valueText,
    'aria-label': ariaLabel,
    ...props
  },
  ref,
) {
  const labelId = useId()
  const clamped = Math.min(max, Math.max(min, value))
  const ratio = max === min ? 0 : (clamped - min) / (max - min)
  const tone = toneOf(clamped, min, max, low, high, optimum)
  return (
    <div ref={ref} className={cx('lg-meter', className)} {...props}>
      {label || valueText ? (
        <div className="lg-progress-head">
          <span id={labelId}>{label}</span>
          {valueText ? <span className="lg-progress-value">{valueText}</span> : null}
        </div>
      ) : null}
      <div
        role="meter"
        className="lg-meter-track"
        aria-label={ariaLabel}
        aria-labelledby={label && !ariaLabel ? labelId : undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-valuetext={valueText}
        data-tone={tone}
      >
        <div className="lg-meter-fill" style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  )
})
