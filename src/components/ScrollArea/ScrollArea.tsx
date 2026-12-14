'use client'
import * as ScrollPrimitive from '@radix-ui/react-scroll-area'
import { forwardRef, useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react'
import { cx } from '../../lib/cx'

export interface ScrollAreaProps extends ComponentPropsWithoutRef<typeof ScrollPrimitive.Root> {
  /**
   * Which bars to draw. Native scrolling, wheel and touch work in every case.
   * @default 'vertical'
   */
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
  const viewport = useRef<HTMLDivElement | null>(null)
  const [scrolls, setScrolls] = useState(false)
  // Keyboard users can only scroll a region they can focus, so a viewport that overflows takes
  // a tab stop (and arrow keys then scroll it), as browsers do for native scrollers.
  useEffect(() => {
    const node = viewport.current
    if (!node) return
    const check = () =>
      setScrolls(
        node.scrollHeight > node.clientHeight + 1 || node.scrollWidth > node.clientWidth + 1,
      )
    check()
    const observer = new ResizeObserver(check)
    observer.observe(node)
    for (const child of Array.from(node.children)) observer.observe(child)
    return () => observer.disconnect()
  }, [children])
  return (
    <ScrollPrimitive.Root ref={ref} type={type} className={cx('lg-scroll', className)} {...props}>
      <ScrollPrimitive.Viewport
        tabIndex={scrolls ? 0 : undefined}
        {...viewportProps}
        ref={viewport}
        className={cx('lg-scroll-viewport', viewportProps?.className)}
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
