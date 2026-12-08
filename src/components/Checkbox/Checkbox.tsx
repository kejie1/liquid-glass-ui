import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { GlassSurface } from '../GlassSurface'

export interface CheckboxProps extends ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> {
  label?: ReactNode
}

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox(
  { className, label, ...props },
  ref,
) {
  const control = (
    <CheckboxPrimitive.Root asChild {...props}>
      <GlassSurface
        as="button"
        ref={ref}
        radius="circle"
        material="regular"
        elevation="raised"
        specular="edge"
        interactive
        className={cn('lg-check', className)}
      >
        <CheckboxPrimitive.Indicator className="lg-check-icon" asChild>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M3.5 8.2 6.4 11l6.1-6.2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </CheckboxPrimitive.Indicator>
      </GlassSurface>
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
