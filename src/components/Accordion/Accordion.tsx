'use client'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { cx } from '../../lib/cx'

/**
 * Collapsible rows in one inset-grouped container. The container is the frosted content-layer
 * material (like Card), not a lens: it changes height as rows open, and Apple keeps glass for
 * the controls that float over content.
 */
export const Accordion = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof AccordionPrimitive.Root>
>(function Accordion({ className, ...props }, ref) {
  return (
    <AccordionPrimitive.Root
      ref={ref}
      className={cx('lg-accordion lg-standard', className)}
      {...props}
    />
  )
})

export const AccordionItem = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(function AccordionItem({ className, ...props }, ref) {
  return (
    <AccordionPrimitive.Item ref={ref} className={cx('lg-accordion-item', className)} {...props} />
  )
})

export const AccordionTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>(function AccordionTrigger({ className, children, ...props }, ref) {
  return (
    <AccordionPrimitive.Header className="lg-accordion-header">
      <AccordionPrimitive.Trigger
        ref={ref}
        className={cx('lg-accordion-trigger', className)}
        {...props}
      >
        <span className="lg-accordion-title">{children}</span>
        <svg viewBox="0 0 16 16" className="lg-accordion-chevron" aria-hidden="true">
          <path
            d="M4 6.2 8 10l4-3.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
})

export const AccordionContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(function AccordionContent({ className, children, ...props }, ref) {
  return (
    <AccordionPrimitive.Content
      ref={ref}
      className={cx('lg-accordion-content', className)}
      {...props}
    >
      <div className="lg-accordion-inner">{children}</div>
    </AccordionPrimitive.Content>
  )
})
