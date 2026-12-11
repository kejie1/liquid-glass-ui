'use client'
import * as TogglePrimitive from '@radix-ui/react-toggle'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { cx } from '../../lib/cx'

export interface ToggleProps extends ComponentPropsWithoutRef<typeof TogglePrimitive.Root> {
  /** 尺寸：`sm`、`md`（默认）、`icon`（正方形图标按钮，需要 `aria-label`）。 */
  size?: 'sm' | 'md' | 'icon'
}

/** A two-state button, flat in both states: a quiet fill when off, the accent when on. */
export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(
  { className, size = 'md', ...props },
  ref,
) {
  return (
    <TogglePrimitive.Root
      ref={ref}
      className={cx('lg-toggle', `lg-toggle-${size}`, className)}
      {...props}
    />
  )
})
