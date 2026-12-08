import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Switch } from './Switch'

describe('Switch', () => {
  it('toggles with click and Space', async () => {
    const user = userEvent.setup()
    render(<Switch aria-label="Wi-Fi" />)
    const control = screen.getByRole('switch', { name: 'Wi-Fi' })
    expect(control).not.toBeChecked()
    await user.click(control)
    expect(control).toBeChecked()
    control.focus()
    await user.keyboard(' ')
    expect(control).not.toBeChecked()
  })
})
