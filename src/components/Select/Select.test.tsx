import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Field, FieldLabel } from '../Field/Field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './Select'

describe('Select', () => {
  it('opens and chooses an option', async () => {
    const user = userEvent.setup()
    render(
      <Select defaultValue="apple">
        <SelectTrigger aria-label="Fruit">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="pear">Pear</SelectItem>
        </SelectContent>
      </Select>,
    )
    const trigger = screen.getByRole('combobox', { name: 'Fruit' })
    expect(trigger).toHaveTextContent('Apple')
    await user.click(trigger)
    await user.click(await screen.findByRole('option', { name: 'Pear' }))
    expect(trigger).toHaveTextContent('Pear')
  })

  it('takes its name from the Field label', () => {
    render(
      <Field>
        <FieldLabel>Fruit</FieldLabel>
        <Select defaultValue="apple">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
          </SelectContent>
        </Select>
      </Field>,
    )
    expect(screen.getByRole('combobox', { name: 'Fruit' })).toBeInTheDocument()
  })
})
