'use client'
import * as CollapsiblePrimitive from '@radix-ui/react-collapsible'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { cn } from '../../lib/cn'

export const Collapsible = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Root>
>(function Collapsible({ className, ...props }, ref) {
  return (
    <CollapsiblePrimitive.Root ref={ref} className={cn('lg-collapsible', className)} {...props} />
  )
})

/** A disclosure row: the label and a chevron that turns as the panel opens. */
export const CollapsibleTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Trigger>
>(function CollapsibleTrigger({ className, children, asChild, ...props }, ref) {
  if (asChild) {
    return (
      <CollapsiblePrimitive.Trigger ref={ref} asChild className={className} {...props}>
        {children}
      </CollapsiblePrimitive.Trigger>
    )
  }
  return (
    <CollapsiblePrimitive.Trigger
      ref={ref}
      className={cn('lg-collapsible-trigger', className)}
      {...props}
    >
      <span>{children}</span>
      <svg viewBox="0 0 16 16" className="lg-collapsible-chevron" aria-hidden="true">
        <path
          d="m6 3.5 4.5 4.5L6 12.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </CollapsiblePrimitive.Trigger>
  )
})

/** The panel grows from its natural height; no glass map has to be rebuilt as it does. */
export const CollapsibleContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Content>
>(function CollapsibleContent({ className, children, ...props }, ref) {
  return (
    <CollapsiblePrimitive.Content
      ref={ref}
      className={cn('lg-collapsible-content', className)}
      {...props}
    >
      <div className="lg-collapsible-inner">{children}</div>
    </CollapsiblePrimitive.Content>
  )
})
