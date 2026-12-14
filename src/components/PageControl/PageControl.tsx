'use client'
import { forwardRef, useRef, type HTMLAttributes, type KeyboardEvent } from 'react'
import { cx } from '../../lib/cx'
import { useControllableState } from '../../lib/use-controllable'
import { GlassSurface } from '../GlassSurface'

export interface PageControlProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'defaultValue' | 'onChange'
> {
  /** Number of pages. */
  count: number
  /** Zero-based current page. */
  value?: number
  /**
   * The initial page, from 0 (uncontrolled).
   * @default 0
   */
  defaultValue?: number
  /** Called with the page index when a dot is clicked. */
  onValueChange?: (page: number) => void
  /**
   * Sit the dots on a small glass capsule, for busy backgrounds.
   * @default false
   */
  platter?: boolean
  /**
   * `onMedia` draws white dots with a soft shadow, for sitting directly over a photo or video
   * (a carousel, a story). `default` uses the label colour.
   */
  variant?: 'default' | 'onMedia'
  /**
   * Accessible name for page n of N; receives 1-based numbers.
   * @default (page, total) => `Page ${page} of ${total}`
   */
  pageLabel?: (page: number, count: number) => string
}

/**
 * The row of dots under a pager. Each dot is a button; arrow keys move the page, and only the
 * current dot is in the tab order.
 */
export const PageControl = forwardRef<HTMLDivElement, PageControlProps>(function PageControl(
  {
    className,
    count,
    value,
    defaultValue = 0,
    onValueChange,
    platter = false,
    variant = 'default',
    pageLabel = (page, total) => `Page ${page} of ${total}`,
    'aria-label': ariaLabel = 'Pages',
    ...props
  },
  ref,
) {
  const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange)
  const dots = useRef<Array<HTMLButtonElement | null>>([])
  const go = (page: number) => {
    const next = Math.min(count - 1, Math.max(0, page))
    if (next !== current) setCurrent(next)
    dots.current[next]?.focus()
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight'
    const back = rtl ? 'ArrowRight' : 'ArrowLeft'
    if (event.key === forward) go(current + 1)
    else if (event.key === back) go(current - 1)
    else if (event.key === 'Home') go(0)
    else if (event.key === 'End') go(count - 1)
    else return
    event.preventDefault()
  }
  const row = (
    <div className="lg-pagecontrol-dots">
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          ref={(node) => {
            dots.current[index] = node
          }}
          type="button"
          className="lg-pagecontrol-dot"
          aria-label={pageLabel(index + 1, count)}
          aria-current={index === current ? 'page' : undefined}
          tabIndex={index === current ? 0 : -1}
          onClick={() => go(index)}
        />
      ))}
    </div>
  )
  return (
    <div
      ref={ref}
      role="group"
      aria-label={ariaLabel}
      className={cx('lg-pagecontrol', className)}
      data-platter={platter ? '' : undefined}
      data-variant={variant}
      onKeyDown={onKeyDown}
      {...props}
    >
      {platter ? (
        <GlassSurface
          radius="pill"
          material="clear"
          elevation="none"
          className="lg-pagecontrol-platter"
        >
          {row}
        </GlassSurface>
      ) : (
        row
      )}
    </div>
  )
})
