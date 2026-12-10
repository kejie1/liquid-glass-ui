'use client'
import * as SeparatorPrimitive from '@radix-ui/react-separator'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { cn } from '../../lib/cn'

/**
 * A hairline groove: a dark line with a faint lit line beside it. It is one pixel wide, so it
 * is never a glass surface of its own; it is cut into whatever it sits on.
 */
export const Separator = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>
>(function Separator({ className, orientation = 'horizontal', decorative = true, ...props }, ref) {
  return (
    <SeparatorPrimitive.Root
      ref={ref}
      orientation={orientation}
      decorative={decorative}
      className={cn('lg-separator', className)}
      {...props}
    />
  )
})
