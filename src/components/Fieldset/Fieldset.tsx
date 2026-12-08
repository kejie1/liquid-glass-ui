import { forwardRef, type FieldsetHTMLAttributes, type HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

/**
 * A legend and a gap. The container deliberately is not a surface: it would only be a lens
 * for the lenses inside it to bend.
 */
export const Fieldset = forwardRef<
  HTMLFieldSetElement,
  FieldsetHTMLAttributes<HTMLFieldSetElement>
>(function Fieldset({ className, ...props }, ref) {
  return <fieldset ref={ref} className={cn('lg-fieldset', className)} {...props} />
})

export const FieldsetLegend = forwardRef<HTMLLegendElement, HTMLAttributes<HTMLLegendElement>>(
  function FieldsetLegend({ className, ...props }, ref) {
    return <legend ref={ref} className={cn('lg-fieldset-legend', className)} {...props} />
  },
)
