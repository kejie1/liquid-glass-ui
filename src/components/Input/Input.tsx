'use client'
import { forwardRef, type InputHTMLAttributes } from 'react'
import { cx } from '../../lib/cx'
import { useFieldControlProps } from '../../lib/field'
import { GlassSurface } from '../GlassSurface'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /**
   * Marks the field invalid: sets `aria-invalid` and draws the red outline.
   * @default false
   */
  invalid?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid: invalidProp = false, ...rest },
  ref,
) {
  const { props, invalid } = useFieldControlProps(rest, invalidProp)
  return (
    <GlassSurface
      className={cx('lg-field', className)}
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
