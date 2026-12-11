'use client'
import * as SelectPrimitive from '@radix-ui/react-select'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { cx } from '../../lib/cx'
import { useField } from '../../lib/field'
import { GlassSurface } from '../GlassSurface'
import { usePortalContainer } from '../../theme'

export const Select = SelectPrimitive.Root
export const SelectValue = SelectPrimitive.Value
export const SelectGroup = SelectPrimitive.Group

export const SelectTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(function SelectTrigger({ className, children, ...props }, ref) {
  const field = useField()
  return (
    <SelectPrimitive.Trigger
      asChild
      id={field?.controlId}
      // The trigger is a combobox, which <label for> cannot name: point at the label instead.
      aria-labelledby={field && !props['aria-label'] ? field.labelId : undefined}
      aria-describedby={
        field
          ? [field.descriptionId, field.invalid ? field.errorId : ''].join(' ').trim()
          : undefined
      }
      aria-invalid={field?.invalid || undefined}
      disabled={field?.disabled || undefined}
      {...props}
    >
      <GlassSurface
        as="button"
        ref={ref}
        radius="pill"
        material="regular"
        elevation="raised"
        specular="edge"
        interactive
        className={cx('lg-select-trigger', className)}
      >
        {children}
        <SelectPrimitive.Icon className="lg-select-icon" aria-hidden>
          <svg viewBox="0 0 16 16">
            <path
              d="M4 6.2 8 10l4-3.8"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </SelectPrimitive.Icon>
      </GlassSurface>
    </SelectPrimitive.Trigger>
  )
})

export const SelectContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(function SelectContent({ className, children, position = 'popper', ...props }, ref) {
  return (
    <SelectPrimitive.Portal container={usePortalContainer()}>
      <SelectPrimitive.Content
        ref={ref}
        position={position}
        sideOffset={8}
        className={cx('lg-select-content', className)}
        {...props}
      >
        <GlassSurface
          radius="menu"
          elevation="float"
          material="regular"
          specular="edge"
          className="lg-menu"
        >
          <SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport>
        </GlassSurface>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
})

export const SelectItem = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(function SelectItem({ className, children, ...props }, ref) {
  return (
    <SelectPrimitive.Item ref={ref} className={cx('lg-select-item', className)} {...props}>
      <SelectPrimitive.ItemIndicator className="lg-select-check">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M3.5 8.2 6.4 11l6.1-6.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </SelectPrimitive.ItemIndicator>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
})

export const SelectLabel = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(function SelectLabel({ className, ...props }, ref) {
  return (
    <SelectPrimitive.Label
      ref={ref}
      className={cx('lg-select-item', className)}
      style={{ fontSize: 12, color: 'var(--lg-secondary)', fontWeight: 600 }}
      {...props}
    />
  )
})
