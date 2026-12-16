'use client'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import {
  forwardRef,
  useRef,
  type ComponentPropsWithoutRef,
  type HTMLAttributes,
  type PointerEvent,
} from 'react'
import { cx } from '../../lib/cx'
import { mergeRefs } from '../../lib/merge-refs'
import { GlassSurface } from '../GlassSurface'
import { ignoreToastTarget } from '../../lib/toast-guard'
import { usePortalContainer } from '../../theme'

export const Sheet = DialogPrimitive.Root
export const SheetTrigger = DialogPrimitive.Trigger
export const SheetClose = DialogPrimitive.Close

export interface SheetContentProps extends ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> {
  /** `bottom` is the iOS sheet; `right` and `left` are side drawers for wide layouts (see
   * Drawer).
   * @default 'bottom'
   */
  side?: 'bottom' | 'right' | 'left'
  /** Show the grabber. Defaults to on for bottom sheets. */
  grabber?: boolean
  /**
   * Drag the sheet toward its edge to dismiss it (pointer, touch or pen): past about a quarter
   * of its size, or with a flick. Default true.
   */
  draggable?: boolean
  /**
   * False keeps the sheet open until your code closes it: no dragging away, and Escape and
   * clicks outside do nothing. Default true.
   */
  dismissible?: boolean
}

/** Share of the sheet's size a drag must pass to dismiss it. */
const DISMISS_FRACTION = 0.28
/** Speed (px/ms) toward the edge at release that dismisses whatever the distance (a flick). */
const DISMISS_VELOCITY = 0.5
/** Movement before a press becomes a drag, px (smaller is a tap). */
const ENGAGE_DISTANCE = 6
/** Where a press is left to the control under it. */
const NO_DRAG =
  'input, textarea, select, button, a[href], [contenteditable=""], [contenteditable="true"], [role="slider"], [role="spinbutton"], [data-lg-no-drag]'

/** Past the resting edge the sheet resists, like a rubber band: it moves less and less. */
function rubberBand(overshoot: number, size: number) {
  const c = 0.55
  return (1 - 1 / ((overshoot * c) / Math.max(1, size) + 1)) * Math.max(1, size) * 0.5
}

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The nearest element between `from` and `root` that scrolls vertically and has room to. */
function scrollParent(from: Element | null, root: Element) {
  for (let el = from; el && el !== root; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el)
    if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1)
      return el as HTMLElement
  }
  return null
}

interface DragState {
  id: number
  x0: number
  y0: number
  engaged: boolean
  start: number
  last: number
  time: number
  velocity: number
  scroller: HTMLElement | null
}

/**
 * A floating glass sheet, inset from the screen edges as iOS 26 sheets are. Drag it toward its
 * edge (the grabber, the header, or any part that is not a control or scrolled content) past
 * roughly a quarter of its size, or flick it, to dismiss; it follows the finger, resists past
 * its resting place, and springs back otherwise. Escape, a click outside and the focus trap
 * work as in any dialog.
 */
export const SheetContent = forwardRef<HTMLDivElement, SheetContentProps>(function SheetContent(
  {
    className,
    children,
    side = 'bottom',
    grabber = side === 'bottom',
    draggable = true,
    dismissible = true,
    onPointerDown: onPointerDownProp,
    onPointerMove: onPointerMoveProp,
    onPointerUp: onPointerUpProp,
    onPointerCancel: onPointerCancelProp,
    onEscapeKeyDown,
    onPointerDownOutside,
    onInteractOutside,
    ...props
  },
  ref,
) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const drag = useRef<DragState | null>(null)
  const horizontal = side !== 'bottom'
  // Dragging toward the edge the sheet is attached to dismisses it.
  const sign = side === 'left' ? -1 : 1
  const canDrag = draggable && dismissible

  const overlayOf = (sheet: HTMLElement) => {
    const prev = sheet.previousElementSibling as HTMLElement | null
    return prev?.classList.contains('lg-sheet-overlay') ? prev : null
  }
  const along = (event: PointerEvent<HTMLElement>) =>
    (horizontal ? event.clientX : event.clientY) * sign

  const settle = (sheet: HTMLElement) => {
    const overlay = overlayOf(sheet)
    sheet.removeAttribute('data-dragging')
    const instant = reducedMotion()
    sheet.style.transition = instant ? 'none' : 'transform 0.4s cubic-bezier(0.32, 0.72, 0, 1)'
    sheet.style.transform = ''
    if (overlay) {
      overlay.style.transition = instant ? 'none' : 'opacity 0.4s ease'
      overlay.style.opacity = ''
    }
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    onPointerDownProp?.(event)
    if (!canDrag || event.defaultPrevented || event.button !== 0 || !event.isPrimary) return
    const target = event.target as Element
    if (target.closest(NO_DRAG)) return
    // Not while it is still sliding in: the drag would fight the opening animation.
    if (sheetRef.current?.getAnimations?.().some((a) => a.playState === 'running')) return
    drag.current = {
      id: event.pointerId,
      x0: event.clientX,
      y0: event.clientY,
      engaged: false,
      start: 0,
      last: 0,
      time: event.timeStamp,
      velocity: 0,
      scroller: horizontal ? null : scrollParent(target, event.currentTarget),
    }
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    onPointerMoveProp?.(event)
    const state = drag.current
    const sheet = sheetRef.current
    if (!state || !sheet || event.pointerId !== state.id) return
    if (!state.engaged) {
      const dx = event.clientX - state.x0
      const dy = event.clientY - state.y0
      if (Math.hypot(dx, dy) < ENGAGE_DISTANCE) return
      const main = (horizontal ? dx : dy) * sign
      const cross = horizontal ? dy : dx
      // Across the dismiss axis it is not ours (a scroll, a swipe in the content).
      if (Math.abs(cross) > Math.abs(main)) {
        drag.current = null
        return
      }
      // In scrolled content, only a pull down from the very top drags the sheet.
      if (state.scroller && (state.scroller.scrollTop > 0 || main < 0)) {
        drag.current = null
        return
      }
      state.engaged = true
      state.start = along(event) - main
      state.last = state.start
      event.currentTarget.setPointerCapture?.(event.pointerId)
      sheet.setAttribute('data-dragging', '')
      sheet.style.transition = 'none'
      const overlay = overlayOf(sheet)
      if (overlay) overlay.style.transition = 'none'
    }
    const point = along(event)
    const elapsed = Math.max(1, event.timeStamp - state.time)
    // Smoothed, so one jittery last sample does not decide a flick.
    state.velocity = state.velocity * 0.4 + ((point - state.last) / elapsed) * 0.6
    state.last = point
    state.time = event.timeStamp
    const size = horizontal ? sheet.offsetWidth : sheet.offsetHeight
    const distance = point - state.start
    const travel = distance >= 0 ? distance : -rubberBand(-distance, size)
    sheet.style.transform = horizontal
      ? `translateX(${travel * sign}px)`
      : `translateY(${travel}px)`
    const overlay = overlayOf(sheet)
    if (overlay) overlay.style.opacity = String(1 - Math.min(1, Math.max(0, travel) / size))
  }

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    if (cancelled) onPointerCancelProp?.(event)
    else onPointerUpProp?.(event)
    const state = drag.current
    const sheet = sheetRef.current
    drag.current = null
    if (!state?.engaged || !sheet || event.pointerId !== state.id) return
    event.currentTarget.releasePointerCapture?.(event.pointerId)
    const size = horizontal ? sheet.offsetWidth : sheet.offsetHeight
    const distance = state.last - state.start
    // A stale sample (the finger rested before lifting) is no flick.
    const fresh = event.timeStamp - state.time < 80
    const flick = fresh && state.velocity > DISMISS_VELOCITY && distance > ENGAGE_DISTANCE
    if (!cancelled && (distance > size * DISMISS_FRACTION || flick)) {
      // Close from where the finger left it: the closing animation only names its end, so it
      // starts from this transform; the overlay fades from its current opacity too.
      sheet.removeAttribute('data-dragging')
      overlayOf(sheet)?.setAttribute('data-dismissed-by-drag', '')
      closeRef.current?.click()
      return
    }
    settle(sheet)
  }

  return (
    <DialogPrimitive.Portal container={usePortalContainer()}>
      <DialogPrimitive.Overlay className="lg-overlay lg-sheet-overlay" />
      <DialogPrimitive.Content
        ref={mergeRefs(ref, sheetRef)}
        data-side={side}
        data-grabber={grabber ? 'true' : 'false'}
        data-draggable={canDrag ? '' : undefined}
        className={cx('lg-sheet', className)}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          ;(event.currentTarget as HTMLElement | null)?.focus()
        }}
        onEscapeKeyDown={(event) => {
          onEscapeKeyDown?.(event)
          if (!dismissible) event.preventDefault()
        }}
        onPointerDownOutside={(event) => {
          onPointerDownOutside?.(event)
          ignoreToastTarget(event)
          if (!dismissible) event.preventDefault()
        }}
        onInteractOutside={(event) => {
          onInteractOutside?.(event)
          ignoreToastTarget(event)
          if (!dismissible) event.preventDefault()
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => onPointerEnd(event, false)}
        onPointerCancel={(event) => onPointerEnd(event, true)}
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
            <div className="lg-sheet-grabber" aria-hidden="true">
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
    return <div ref={ref} className={cx('lg-sheet-header', className)} {...props} />
  },
)

export const SheetTitle = forwardRef<
  HTMLHeadingElement,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(function SheetTitle({ className, ...props }, ref) {
  return <DialogPrimitive.Title ref={ref} className={cx('lg-sheet-title', className)} {...props} />
})

export const SheetDescription = forwardRef<
  HTMLParagraphElement,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(function SheetDescription({ className, ...props }, ref) {
  return (
    <DialogPrimitive.Description
      ref={ref}
      className={cx('lg-sheet-description', className)}
      {...props}
    />
  )
})

/** The scrolling middle of a sheet. */
export const SheetBody = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function SheetBody({ className, ...props }, ref) {
    return <div ref={ref} className={cx('lg-sheet-main', className)} {...props} />
  },
)

export const SheetFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function SheetFooter({ className, ...props }, ref) {
    return <div ref={ref} className={cx('lg-sheet-footer', className)} {...props} />
  },
)
