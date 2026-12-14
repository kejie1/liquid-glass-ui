'use client'
import { forwardRef, type HTMLAttributes } from 'react'
import { cx } from '../../lib/cx'
import { useAutoRepeat } from '../../lib/use-auto-repeat'
import { stepNumber } from '../../lib/number'
import { useControllableState } from '../../lib/use-controllable'

export interface StepperProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  /** The number (controlled). */
  value?: number
  /**
   * The initial number (uncontrolled).
   * @default 0
   */
  defaultValue?: number
  /**
   * The minimum.
   * @default Number.NEGATIVE_INFINITY
   */
  min?: number
  /**
   * The maximum.
   * @default Number.POSITIVE_INFINITY
   */
  max?: number
  /** The step. Defaults to 1. */
  step?: number
  /**
   * Disables both buttons.
   * @default false
   */
  disabled?: boolean
  /** Called with the new number. */
  onValueChange?: (value: number) => void
  /**
   * Accessible name of the minus button.
   * @default 'Decrease'
   */
  decrementLabel?: string
  /**
   * Accessible name of the plus button.
   * @default 'Increase'
   */
  incrementLabel?: string
}

export function MinusGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 8h10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

export function PlusGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3 8h10M8 3v10"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * HIG stepper: a 94×32 capsule split into − and +. It sits in the content layer, so it is a
 * frosted fill rather than a lens. The value itself is shown by the caller, as on iOS.
 */
export const Stepper = forwardRef<HTMLDivElement, StepperProps>(function Stepper(
  {
    className,
    value,
    defaultValue = 0,
    min = Number.NEGATIVE_INFINITY,
    max = Number.POSITIVE_INFINITY,
    step = 1,
    disabled = false,
    onValueChange,
    decrementLabel = 'Decrease',
    incrementLabel = 'Increase',
    ...props
  },
  ref,
) {
  const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange)
  const move = (direction: 1 | -1) => {
    const next = stepNumber(current, direction, step, min, max)
    if (next !== current) setCurrent(next)
  }
  const decrement = useAutoRepeat(() => move(-1))
  const increment = useAutoRepeat(() => move(1))
  return (
    <div
      ref={ref}
      role="group"
      data-disabled={disabled ? '' : undefined}
      className={cx('lg-stepper', className)}
      {...props}
    >
      <button
        type="button"
        className="lg-stepper-btn"
        aria-label={decrementLabel}
        disabled={disabled || current <= min}
        {...decrement}
      >
        <MinusGlyph />
      </button>
      <span className="lg-stepper-sep" aria-hidden="true" />
      <button
        type="button"
        className="lg-stepper-btn"
        aria-label={incrementLabel}
        disabled={disabled || current >= max}
        {...increment}
      >
        <PlusGlyph />
      </button>
      <span className="lg-sr-only" aria-live="polite">
        {current}
      </span>
    </div>
  )
})
