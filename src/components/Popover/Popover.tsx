import * as PopoverPrimitive from '@radix-ui/react-popover'
import { forwardRef, type ComponentPropsWithoutRef, type HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { GlassSurface } from '../GlassSurface'

export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger
export const PopoverAnchor = PopoverPrimitive.Anchor
export const PopoverClose = PopoverPrimitive.Close

export interface PopoverContentProps extends ComponentPropsWithoutRef<
  typeof PopoverPrimitive.Content
> {
  /** Draw the tail that points at the trigger. On by default, as on iOS. */
  arrow?: boolean
}

/**
 * A floating glass panel anchored to its trigger, with a frosted tail pointing at it. It grows
 * out of the trigger's side.
 */
export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(
  function PopoverContent(
    {
      className,
      children,
      arrow = true,
      sideOffset = arrow ? 15 : 10,
      collisionPadding = 12,
      onOpenAutoFocus,
      ...props
    },
    ref,
  ) {
    return (
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          ref={ref}
          sideOffset={sideOffset}
          collisionPadding={collisionPadding}
          className={cn('lg-popover', className)}
          data-arrow={arrow ? 'true' : undefined}
          // Focus the panel rather than its first control, so opening with a pointer does not
          // paint a focus halo on, say, a slider thumb. Keyboard users Tab in from there.
          onOpenAutoFocus={(event) => {
            onOpenAutoFocus?.(event)
            if (event.defaultPrevented) return
            event.preventDefault()
            ;(event.currentTarget as HTMLElement | null)?.focus()
          }}
          {...props}
        >
          <GlassSurface
            radius="card"
            elevation="float"
            material="thick"
            specular="edge"
            className="lg-popover-panel"
          >
            {children}
          </GlassSurface>
          {arrow ? (
            <PopoverPrimitive.Arrow asChild width={24} height={12}>
              <span className="lg-popover-arrow" aria-hidden="true" />
            </PopoverPrimitive.Arrow>
          ) : null}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    )
  },
)

export const PopoverTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  function PopoverTitle({ className, ...props }, ref) {
    return <h3 ref={ref} className={cn('lg-popover-title', className)} {...props} />
  },
)

export const PopoverDescription = forwardRef<
  HTMLParagraphElement,
  HTMLAttributes<HTMLParagraphElement>
>(function PopoverDescription({ className, ...props }, ref) {
  return <p ref={ref} className={cn('lg-popover-description', className)} {...props} />
})
