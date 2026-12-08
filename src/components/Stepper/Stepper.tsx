import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { stepNumber, useControllableState } from '../../lib/use-controllable'

export interface StepperProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  value?: number
  defaultValue?: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  onValueChange?: (value: number) => void
  decrementLabel?: string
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
  const move = (direction: 1 | -1) => setCurrent(stepNumber(current, direction, step, min, max))
  return (
    <div
      ref={ref}
      role="group"
      data-disabled={disabled ? '' : undefined}
      className={cn('lg-stepper', className)}
      {...props}
    >
      <button
        type="button"
        className="lg-stepper-btn"
        aria-label={decrementLabel}
        disabled={disabled || current <= min}
        onClick={() => move(-1)}
      >
        <MinusGlyph />
      </button>
      <span className="lg-stepper-sep" aria-hidden="true" />
      <button
        type="button"
        className="lg-stepper-btn"
        aria-label={incrementLabel}
        disabled={disabled || current >= max}
        onClick={() => move(1)}
      >
        <PlusGlyph />
      </button>
      <span className="lg-sr-only" aria-live="polite">
        {current}
      </span>
    </div>
  )
})
