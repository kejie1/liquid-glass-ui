import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Input } from './Input'

describe('Input', () => {
  it('accepts typing and marks invalid fields', async () => {
    const user = userEvent.setup()
    render(<Input aria-label="Name" invalid />)
    const field = screen.getByRole('textbox', { name: 'Name' })
    expect(field).toHaveAttribute('aria-invalid', 'true')
    await user.type(field, 'Ada')
    expect(field).toHaveValue('Ada')
  })
})
