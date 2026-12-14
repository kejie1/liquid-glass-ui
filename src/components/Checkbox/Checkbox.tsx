'use client'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cx } from '../../lib/cx'

export interface CheckboxProps extends ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> {
  /** Text next to the box; clicking it toggles too. Without it, give the box an `aria-label`. */
  label?: ReactNode
}

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox(
  { className, label, ...props },
  ref,
) {
  const control = (
    <CheckboxPrimitive.Root ref={ref} className={cx('lg-check', className)} {...props}>
      <CheckboxPrimitive.Indicator className="lg-check-icon" asChild>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path
            className="lg-check-dash"
            d="M4 8h8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            className="lg-check-tick"
            d="M3.5 8.2 6.4 11l6.1-6.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )

  if (!label) return control
  return (
    <label className="lg-choice">
      {control}
      <span>{label}</span>
    </label>
  )
})
