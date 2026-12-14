'use client'
import {
  forwardRef,
  useContext,
  useId,
  type HTMLAttributes,
  type LabelHTMLAttributes,
  type ReactNode,
} from 'react'
import { cx } from '../../lib/cx'
import { FieldContext, FormErrorsContext, useField } from '../../lib/field'

export interface FieldProps extends HTMLAttributes<HTMLDivElement> {
  /** Name of the control; also the key of its message in <Form errors>. */
  name?: string
  /**
   * Marks the field invalid: the control gets `aria-invalid` and `FieldError` shows.
   * @default false
   */
  invalid?: boolean
  /**
   * Required: an asterisk after the label, passed on to the control.
   * @default false
   */
  required?: boolean
  /**
   * Disabled: passed on to the control.
   * @default false
   */
  disabled?: boolean
  /** Error message; shown by <FieldError> when the field is invalid. */
  error?: ReactNode
}

/**
 * A labelled form field. The control (Input, Textarea, NumberField, SearchField, Select) sits
 * on its own glass surface; the field itself is layout only. It hands the control its id,
 * aria-describedby, aria-invalid, required and disabled.
 */
export const Field = forwardRef<HTMLDivElement, FieldProps>(function Field(
  { className, name, invalid = false, required = false, disabled = false, error, ...props },
  ref,
) {
  const id = useId()
  const formErrors = useContext(FormErrorsContext)
  const formError = name ? formErrors?.[name] : undefined
  const message = error ?? formError
  const isInvalid = invalid || Boolean(formError)
  return (
    <FieldContext.Provider
      value={{
        controlId: `${id}-control`,
        labelId: `${id}-label`,
        descriptionId: `${id}-description`,
        errorId: `${id}-error`,
        name,
        invalid: isInvalid,
        required,
        disabled,
        error: message,
      }}
    >
      <div
        ref={ref}
        className={cx('lg-form-field', className)}
        data-invalid={isInvalid ? 'true' : undefined}
        data-disabled={disabled ? '' : undefined}
        {...props}
      />
    </FieldContext.Provider>
  )
})

export const FieldLabel = forwardRef<HTMLLabelElement, LabelHTMLAttributes<HTMLLabelElement>>(
  function FieldLabel({ className, children, ...props }, ref) {
    const field = useField()
    return (
      <label
        ref={ref}
        id={field?.labelId}
        htmlFor={field?.controlId}
        className={cx('lg-field-label', className)}
        {...props}
      >
        {children}
        {field?.required ? (
          <span className="lg-field-required" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
    )
  },
)

export const FieldDescription = forwardRef<
  HTMLParagraphElement,
  HTMLAttributes<HTMLParagraphElement>
>(function FieldDescription({ className, ...props }, ref) {
  const field = useField()
  return (
    <p
      ref={ref}
      id={field?.descriptionId}
      className={cx('lg-field-description', className)}
      {...props}
    />
  )
})

/** Shown only while the field is invalid. Children override the field's `error`. */
export const FieldError = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  function FieldError({ className, children, ...props }, ref) {
    const field = useField()
    const content = children ?? (field?.error as ReactNode)
    if (!field?.invalid || !content) return null
    return (
      <p
        ref={ref}
        id={field.errorId}
        role="alert"
        className={cx('lg-field-error', className)}
        {...props}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="7" fill="currentColor" />
          <path d="M8 4.4v4.4" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="8" cy="11.4" r="1" fill="#fff" />
        </svg>
        <span>{content}</span>
      </p>
    )
  },
)
