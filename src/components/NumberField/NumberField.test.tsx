import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { NumberField } from './NumberField'

describe('NumberField', () => {
  it('commits typed text on blur, clamped to max', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <NumberField aria-label="Amount" defaultValue={2} max={10} onValueChange={onValueChange} />,
    )
    const input = screen.getByRole('spinbutton', { name: 'Amount' })
    await user.clear(input)
    await user.type(input, '1,200')
    await user.tab()
    expect(onValueChange).toHaveBeenLastCalledWith(10)
    expect(input).toHaveValue('10')
  })

  it('steps with arrow keys and the stepper buttons', async () => {
    const user = userEvent.setup()
    render(<NumberField aria-label="数量" defaultValue={1} min={0} />)
    const input = screen.getByRole('spinbutton', { name: '数量' })
    await user.click(input)
    await user.keyboard('{ArrowUp}{ArrowUp}')
    expect(input).toHaveAttribute('aria-valuenow', '3')
    await user.click(screen.getByRole('button', { name: 'Decrease' }))
    expect(input).toHaveValue('2')
  })
})
