'use client'
import * as SwitchPrimitive from '@radix-ui/react-switch'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { GlassSurface } from '../GlassSurface'

export interface SwitchProps extends ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> {
  /** Text next to the switch; clicking it toggles too. Without it, give the switch an `aria-label`. */
  label?: ReactNode
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  { className, label, ...props },
  ref,
) {
  const control = (
    <SwitchPrimitive.Root ref={ref} className={cx('lg-switch', className)} {...props}>
      <SwitchPrimitive.Thumb asChild>
        <GlassSurface
          as="span"
          radius="circle"
          material="clear"
          specular="edge"
          elevation="raised"
          className="lg-switch-thumb"
        />
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  )

  if (!label) return control
  return (
    <label className="lg-choice">
      {control}
      <span>{label}</span>
    </label>
  )
})
