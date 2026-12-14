'use client'
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cx } from '../../lib/cx'

export const RadioGroup = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(function RadioGroup({ className, ...props }, ref) {
  return (
    <RadioGroupPrimitive.Root ref={ref} className={cx('lg-radio-group', className)} {...props} />
  )
})

export interface RadioGroupItemProps extends ComponentPropsWithoutRef<
  typeof RadioGroupPrimitive.Item
> {
  /** Text next to the radio button; clicking it selects too. */
  label?: ReactNode
}

/** A flat control: a hairline ring at rest, an accent disc with a white centre when chosen. */
export const RadioGroupItem = forwardRef<HTMLButtonElement, RadioGroupItemProps>(
  function RadioGroupItem({ className, label, ...props }, ref) {
    const control = (
      <RadioGroupPrimitive.Item ref={ref} className={cx('lg-radio', className)} {...props}>
        <RadioGroupPrimitive.Indicator className="lg-radio-dot" />
      </RadioGroupPrimitive.Item>
    )
    if (!label) return control
    return (
      <label className="lg-choice" data-disabled={props.disabled ? '' : undefined}>
        {control}
        <span>{label}</span>
      </label>
    )
  },
)
