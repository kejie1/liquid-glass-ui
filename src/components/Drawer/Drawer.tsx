import { forwardRef, type CSSProperties } from 'react'
import { cx } from '../../lib/cx'
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  type SheetContentProps,
} from '../Sheet'

/*
 * Drawer is the side form of Sheet. Sheet already draws the bottom sheet (with its grabber
 * and drag-to-dismiss) and a right-hand side sheet; Drawer adds the left side, a width, and
 * defaults suited to navigation and inspector panels. For a bottom drawer, use Sheet.
 */
export const Drawer = Sheet
export const DrawerTrigger = SheetTrigger
export const DrawerClose = SheetClose
export const DrawerHeader = SheetHeader
export const DrawerTitle = SheetTitle
export const DrawerDescription = SheetDescription
export const DrawerBody = SheetBody
export const DrawerFooter = SheetFooter

export interface DrawerContentProps extends Omit<SheetContentProps, 'side' | 'grabber'> {
  /**
   * Edge the drawer slides from.
   * @default 'right'
   */
  side?: 'left' | 'right'
  /** Width (CSS length or px). Capped at the viewport minus the 8px inset. */
  size?: number | string
}

/** A floating glass panel inset from one side of the screen, full height. */
export const DrawerContent = forwardRef<HTMLDivElement, DrawerContentProps>(function DrawerContent(
  { side = 'right', size, className, style, ...props },
  ref,
) {
  return (
    <SheetContent
      ref={ref}
      side={side}
      grabber={false}
      className={cx('lg-drawer', className)}
      style={
        size !== undefined
          ? ({
              '--lg-drawer-size': typeof size === 'number' ? `${size}px` : size,
              ...style,
            } as CSSProperties)
          : style
      }
      {...props}
    />
  )
})
