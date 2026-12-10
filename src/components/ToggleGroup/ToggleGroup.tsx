'use client'
import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { cn } from '../../lib/cn'
import { GlassSurface } from '../GlassSurface'

/**
 * One glass strip holding several toggles. The toggles flatten inside it, so the strip keeps
 * the only lens; an "on" item lifts as a soft selection pill. Items are 36px capsules inset
 * 4px from a 44px strip, so their radius is the strip's minus the inset.
 */
export const ToggleGroup = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root>
>(function ToggleGroup({ className, children, ...props }, ref) {
  return (
    <ToggleGroupPrimitive.Root ref={ref} asChild {...props}>
      <GlassSurface
        radius="pill"
        material="regular"
        elevation="raised"
        specular="edge"
        className={cn('lg-togglegroup', className)}
      >
        {children}
      </GlassSurface>
    </ToggleGroupPrimitive.Root>
  )
})

export const ToggleGroupItem = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item>
>(function ToggleGroupItem({ className, ...props }, ref) {
  return (
    <ToggleGroupPrimitive.Item
      ref={ref}
      className={cn('lg-togglegroup-item', className)}
      {...props}
    />
  )
})
