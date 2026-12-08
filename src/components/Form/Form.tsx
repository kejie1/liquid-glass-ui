import { forwardRef, type FormHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { FormErrorsContext } from '../../lib/field'

export interface FormProps extends FormHTMLAttributes<HTMLFormElement> {
  /** Messages keyed by field name, e.g. errors returned by a server. Each lands on its Field. */
  errors?: Record<string, unknown>
}

/** Routes errors to the field they belong to. It has no surface of its own. */
export const Form = forwardRef<HTMLFormElement, FormProps>(function Form(
  { className, errors, ...props },
  ref,
) {
  return (
    <FormErrorsContext.Provider value={errors}>
      <form ref={ref} className={cn('lg-form', className)} {...props} />
    </FormErrorsContext.Provider>
  )
})
