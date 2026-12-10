'use client'
import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { cn } from '../../lib/cn'
import { GlassSurface } from '../GlassSurface'
import { usePortalContainer } from '../../theme'

export function TooltipProvider({
  delayDuration = 300,
  ...props
}: ComponentPropsWithoutRef<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />
}

export const Tooltip = TooltipPrimitive.Root
export const TooltipTrigger = TooltipPrimitive.Trigger

export const TooltipContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(function TooltipContent({ className, children, sideOffset = 8, ...props }, ref) {
  return (
    <TooltipPrimitive.Portal container={usePortalContainer()}>
      <TooltipPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        className={cn('lg-tooltip', className)}
        {...props}
      >
        <GlassSurface
          radius="menu"
          elevation="float"
          material="regular"
          specular="edge"
          className="lg-tooltip-bubble"
        >
          {children}
        </GlassSurface>
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
})
