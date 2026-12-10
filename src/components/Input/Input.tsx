'use client'
import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { useFieldControlProps } from '../../lib/field'
import { GlassSurface } from '../GlassSurface'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid: invalidProp = false, ...rest },
  ref,
) {
  const { props, invalid } = useFieldControlProps(rest, invalidProp)
  return (
    <GlassSurface
      className={cn('lg-field', className)}
      radius="field"
      material="regular"
      elevation="raised"
      specular="edge"
      data-invalid={invalid ? 'true' : undefined}
    >
      <input
        ref={ref}
        className="lg-field-control"
        aria-invalid={invalid || undefined}
        {...props}
      />
    </GlassSurface>
  )
})
