'use client'
import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { cx } from '../../lib/cx'
import { useFieldControlProps } from '../../lib/field'
import { GlassSurface } from '../GlassSurface'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /**
   * Marks the field invalid: sets `aria-invalid` and draws the red outline.
   * @default false
   */
  invalid?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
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
      <textarea
        ref={ref}
        className="lg-area-control"
        aria-invalid={invalid || undefined}
        {...props}
      />
    </GlassSurface>
  )
})
