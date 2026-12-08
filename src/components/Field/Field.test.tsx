import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Input } from '../Input'
import { NumberField } from '../NumberField'
import { Form } from '../Form'
import { Field, FieldDescription, FieldError, FieldLabel } from './Field'

describe('Field', () => {
  it('labels and describes its control', () => {
    render(
      <Field required>
        <FieldLabel>邮箱</FieldLabel>
        <Input type="email" />
        <FieldDescription>We never share it.</FieldDescription>
      </Field>,
    )
    const input = screen.getByRole('textbox', { name: '邮箱' })
    expect(input).toBeRequired()
    expect(input).toHaveAccessibleDescription('We never share it.')
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('routes a form error to the named field', () => {
    render(
      <Form errors={{ guests: '最多 8 人' }}>
        <Field name="guests">
          <FieldLabel>Guests</FieldLabel>
          <NumberField defaultValue={9} />
          <FieldError />
        </Field>
      </Form>,
    )
    const input = screen.getByRole('spinbutton', { name: 'Guests' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('name', 'guests')
    expect(input).toHaveAccessibleDescription('最多 8 人')
    expect(screen.getByRole('alert')).toHaveTextContent('最多 8 人')
  })
})
