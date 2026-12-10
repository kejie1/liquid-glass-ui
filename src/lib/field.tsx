'use client'
import { createContext, useContext } from 'react'

export interface FieldContextValue {
  controlId: string
  labelId: string
  descriptionId: string
  errorId: string
  name?: string
  invalid: boolean
  required: boolean
  disabled: boolean
  error?: unknown
}

export const FieldContext = createContext<FieldContextValue | null>(null)

/** Errors keyed by field name, supplied by <Form errors={...}>. */
export const FormErrorsContext = createContext<Record<string, unknown> | undefined>(undefined)

export function useField() {
  return useContext(FieldContext)
}

interface ControlProps {
  id?: string
  name?: string
  required?: boolean
  disabled?: boolean
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling'
}

/**
 * Wires a control to the <Field> around it: id for the label, describedby for the
 * description and error, invalid, required, and disabled. Props passed explicitly win.
 */
export function useFieldControlProps<P extends ControlProps>(props: P, invalidProp?: boolean) {
  const field = useField()
  const invalid = Boolean(invalidProp || field?.invalid)
  if (!field) return { props, invalid }
  const describedBy = [
    props['aria-describedby'],
    field.descriptionId,
    field.invalid ? field.errorId : undefined,
  ]
    .filter(Boolean)
    .join(' ')
  return {
    invalid,
    props: {
      ...props,
      id: props.id ?? field.controlId,
      name: props.name ?? field.name,
      required: props.required ?? (field.required || undefined),
      disabled: props.disabled ?? (field.disabled || undefined),
      'aria-describedby': describedBy || undefined,
    } as P,
  }
}
