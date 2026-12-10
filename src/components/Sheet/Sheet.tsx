'use client'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import {
  forwardRef,
  useRef,
  type ComponentPropsWithoutRef,
  type HTMLAttributes,
  type PointerEvent,
} from 'react'
import { cn } from '../../lib/cn'
import { mergeRefs } from '../../lib/merge-refs'
import { GlassSurface } from '../GlassSurface'
import { usePortalContainer } from '../../theme'

export const Sheet = DialogPrimitive.Root
export const SheetTrigger = DialogPrimitive.Trigger
export const SheetClose = DialogPrimitive.Close

export interface SheetContentProps extends ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> {
  /** `bottom` is the iOS sheet; `right` and `left` are side drawers for wide layouts (see
   * Drawer). */
  side?: 'bottom' | 'right' | 'left'
  /** Show the grabber and allow dragging the sheet away. Defaults to on for bottom sheets. */
  grabber?: boolean
}

const DISMISS_FRACTION = 0.28
const DISMISS_VELOCITY = 0.6

/**
 * A floating glass sheet, inset from the screen edges as iOS 26 sheets are. Drag the grabber
 * past roughly a quarter of the height (or flick it) to dismiss.
 */
export const SheetContent = forwardRef<HTMLDivElement, SheetContentProps>(function SheetContent(
  { className, children, side = 'bottom', grabber = side === 'bottom', ...props },
  ref,
) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ start: number; last: number; time: number; velocity: number } | null>(null)
  const horizontal = side !== 'bottom'
  // Dragging toward the edge the sheet is attached to dismisses it.
  const sign = side === 'left' ? -1 : 1

  const offsetOf = (event: PointerEvent<HTMLElement>) =>
    horizontal ? event.clientX : event.clientY

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = offsetOf(event) * sign
    drag.current = { start: point, last: point, time: event.timeStamp, velocity: 0 }
    sheetRef.current?.style.setProperty('transition', 'none')
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    const sheet = sheetRef.current
    if (!state || !sheet) return
    const point = offsetOf(event) * sign
    const elapsed = Math.max(1, event.timeStamp - state.time)
    state.velocity = (point - state.last) / elapsed
    state.last = point
    state.time = event.timeStamp
    const distance = point - state.start
    // Past the resting edge the sheet resists, the way a rubber band does.
    const travel = distance > 0 ? distance : -Math.sqrt(-distance) * 2
    sheet.style.transform = horizontal
      ? `translateX(${travel * sign}px)`
      : `translateY(${travel}px)`
  }
  const onPointerUp = () => {
    const state = drag.current
    const sheet = sheetRef.current
    drag.current = null
    if (!state || !sheet) return
    const size = horizontal ? sheet.offsetWidth : sheet.offsetHeight
    const distance = state.last - state.start
    sheet.style.removeProperty('transition')
    if (distance > size * DISMISS_FRACTION || state.velocity > DISMISS_VELOCITY) {
      closeRef.current?.click()
      return
    }
    sheet.style.transform = ''
  }

  return (
    <DialogPrimitive.Portal container={usePortalContainer()}>
      <DialogPrimitive.Overlay className="lg-overlay lg-sheet-overlay" />
      <DialogPrimitive.Content
        ref={mergeRefs(ref, sheetRef)}
        data-side={side}
        data-grabber={grabber ? 'true' : 'false'}
        className={cn('lg-sheet', className)}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          ;(event.currentTarget as HTMLElement | null)?.focus()
        }}
        {...props}
      >
        <GlassSurface
          radius="sheet"
          elevation="float"
          material="thick"
          specular="edge"
          className="lg-sheet-panel"
        >
          {grabber ? (
            <div
              className="lg-sheet-grabber"
              aria-hidden="true"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            >
              <span />
            </div>
          ) : null}
          {children}
        </GlassSurface>
        <DialogPrimitive.Close ref={closeRef} hidden tabIndex={-1} />
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
})

export const SheetHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function SheetHeader({ className, ...props }, ref) {
    return <div ref={ref} className={cn('lg-sheet-header', className)} {...props} />
  },
)

export const SheetTitle = forwardRef<
  HTMLHeadingElement,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(function SheetTitle({ className, ...props }, ref) {
  return <DialogPrimitive.Title ref={ref} className={cn('lg-sheet-title', className)} {...props} />
})

export const SheetDescription = forwardRef<
  HTMLParagraphElement,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(function SheetDescription({ className, ...props }, ref) {
  return (
    <DialogPrimitive.Description
      ref={ref}
      className={cn('lg-sheet-description', className)}
      {...props}
    />
  )
})

/** The scrolling middle of a sheet. */
export const SheetBody = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function SheetBody({ className, ...props }, ref) {
    return <div ref={ref} className={cn('lg-sheet-main', className)} {...props} />
  },
)

export const SheetFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function SheetFooter({ className, ...props }, ref) {
    return <div ref={ref} className={cn('lg-sheet-footer', className)} {...props} />
  },
)
