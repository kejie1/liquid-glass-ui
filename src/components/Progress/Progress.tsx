'use client'
import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react'
import { cx } from '../../lib/cx'

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Current value; `null` shows the indeterminate bar.
   * @default null
   */
  value?: number | null
  /** The maximum. Defaults to 100. */
  max?: number
  /** Label above the bar; also its accessible name. */
  label?: ReactNode
  /**
   * Show the percentage at the trailing end of the label row.
   * @default false
   */
  showValue?: boolean
}

/** HIG progress view: a 4px flat track with an accent fill, optionally labelled above. */
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  {
    className,
    value = null,
    max = 100,
    label,
    showValue = false,
    'aria-label': ariaLabel,
    ...props
  },
  ref,
) {
  const labelId = useId()
  const indeterminate = value === null
  const ratio = indeterminate ? 0 : Math.min(1, Math.max(0, value / max))
  const percent = Math.round(ratio * 100)
  return (
    <div ref={ref} className={cx('lg-progress', className)} {...props}>
      {label || (showValue && !indeterminate) ? (
        <div className="lg-progress-head">
          <span id={labelId}>{label}</span>
          {showValue && !indeterminate ? (
            <span className="lg-progress-value">{percent}%</span>
          ) : null}
        </div>
      ) : null}
      <div
        role="progressbar"
        className="lg-progress-track"
        aria-label={ariaLabel}
        aria-labelledby={label && !ariaLabel ? labelId : undefined}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        data-state={indeterminate ? 'indeterminate' : 'determinate'}
      >
        <div
          className="lg-progress-bar"
          style={indeterminate ? undefined : { transform: `translateX(${ratio * 100 - 100}%)` }}
        />
      </div>
    </div>
  )
})
