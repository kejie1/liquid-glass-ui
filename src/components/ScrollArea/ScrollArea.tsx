import * as ScrollPrimitive from '@radix-ui/react-scroll-area'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { cn } from '../../lib/cn'

export interface ScrollAreaProps extends ComponentPropsWithoutRef<typeof ScrollPrimitive.Root> {
  /** Which bars to draw. Native scrolling, wheel and touch work in every case. */
  orientation?: 'vertical' | 'horizontal' | 'both'
  /** Props for the scrolling viewport, e.g. tabIndex or aria-label. */
  viewportProps?: ComponentPropsWithoutRef<typeof ScrollPrimitive.Viewport>
}

/**
 * A scroll container with the thin iOS indicator: a rounded thumb that appears while you
 * scroll or hover, thickens under the pointer, and fades out when idle.
 */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { className, children, orientation = 'vertical', type = 'hover', viewportProps, ...props },
  ref,
) {
  const vertical = orientation !== 'horizontal'
  const horizontal = orientation !== 'vertical'
  return (
    <ScrollPrimitive.Root ref={ref} type={type} className={cn('lg-scroll', className)} {...props}>
      <ScrollPrimitive.Viewport
        {...viewportProps}
        className={cn('lg-scroll-viewport', viewportProps?.className)}
      >
        {children}
      </ScrollPrimitive.Viewport>
      {vertical ? (
        <ScrollPrimitive.Scrollbar orientation="vertical" className="lg-scroll-bar">
          <ScrollPrimitive.Thumb className="lg-scroll-thumb" />
        </ScrollPrimitive.Scrollbar>
      ) : null}
      {horizontal ? (
        <ScrollPrimitive.Scrollbar orientation="horizontal" className="lg-scroll-bar">
          <ScrollPrimitive.Thumb className="lg-scroll-thumb" />
        </ScrollPrimitive.Scrollbar>
      ) : null}
      {vertical && horizontal ? <ScrollPrimitive.Corner className="lg-scroll-corner" /> : null}
    </ScrollPrimitive.Root>
  )
})
