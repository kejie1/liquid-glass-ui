import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Stepper } from './Stepper'

describe('Stepper', () => {
  it('steps within its bounds', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Stepper
        aria-label="Guests"
        defaultValue={1}
        min={1}
        max={2}
        onValueChange={onValueChange}
      />,
    )
    const decrease = screen.getByRole('button', { name: 'Decrease' })
    const increase = screen.getByRole('button', { name: 'Increase' })
    expect(decrease).toBeDisabled()
    await user.click(increase)
    expect(onValueChange).toHaveBeenLastCalledWith(2)
    expect(increase).toBeDisabled()
    expect(decrease).toBeEnabled()
  })

  it('snaps fractional steps without float noise', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Stepper defaultValue={0.1} step={0.2} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('button', { name: 'Increase' }))
    expect(onValueChange).toHaveBeenLastCalledWith(0.3)
  })
})
