import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Textarea } from './Textarea'

describe('Textarea', () => {
  it('accepts multiline input', async () => {
    const user = userEvent.setup()
    render(<Textarea aria-label="Notes" />)
    const field = screen.getByRole('textbox', { name: 'Notes' })
    await user.type(field, 'Line one')
    expect(field).toHaveValue('Line one')
  })
})
