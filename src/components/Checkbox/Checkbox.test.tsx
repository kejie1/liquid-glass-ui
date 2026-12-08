import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Checkbox } from './Checkbox'

describe('Checkbox', () => {
  it('toggles with click and keyboard', async () => {
    const user = userEvent.setup()
    render(<Checkbox aria-label="Trail" />)
    const box = screen.getByRole('checkbox', { name: 'Trail' })
    expect(box).not.toBeChecked()
    await user.click(box)
    expect(box).toBeChecked()
    box.focus()
    await user.keyboard(' ')
    expect(box).not.toBeChecked()
  })
})
