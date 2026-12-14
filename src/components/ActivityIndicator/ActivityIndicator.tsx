import { forwardRef, type HTMLAttributes } from 'react'
import { cx } from '../../lib/cx'

export interface ActivityIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  /** Size: `medium` (the default, 20pt) or `large` (37pt). */
  size?: 'medium' | 'large'
  /**
   * Accessible label announced by the status role.
   * @default 'Loading'
   */
  label?: string
  /**
   * Stop the rotation without unmounting; the spokes stay visible, as on iOS when hidesWhenStopped is off.
   * @default true
   */
  animating?: boolean
}

const SPOKES = Array.from({ length: 8 }, (_, index) => index)

/** The iOS eight-spoke spinner. It turns in 45° steps, like UIActivityIndicatorView. */
export const ActivityIndicator = forwardRef<HTMLSpanElement, ActivityIndicatorProps>(
  function ActivityIndicator(
    { className, size = 'medium', label = 'Loading', animating = true, ...props },
    ref,
  ) {
    return (
      <span
        ref={ref}
        role="status"
        aria-label={label}
        data-animating={animating ? 'true' : 'false'}
        className={cx('lg-activity', `lg-activity-${size}`, className)}
        {...props}
      >
        <svg viewBox="0 0 32 32" aria-hidden="true">
          {SPOKES.map((index) => (
            <rect
              key={index}
              x="14.4"
              y="2"
              width="3.2"
              height="8.6"
              rx="1.6"
              fill="currentColor"
              opacity={0.22 + (0.78 * index) / 7}
              transform={`rotate(${index * 45} 16 16)`}
            />
          ))}
        </svg>
      </span>
    )
  },
)
