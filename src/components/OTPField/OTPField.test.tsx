import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { OTPField } from './OTPField'

describe('OTPField', () => {
  it('keeps digits only and reports completion', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    const { container } = render(<OTPField aria-label="验证码" onComplete={onComplete} />)
    const input = screen.getByRole('textbox', { name: '验证码' })
    expect(input).toHaveAttribute('autocomplete', 'one-time-code')
    await user.type(input, '12a3 456')
    expect(input).toHaveValue('123456')
    expect(onComplete).toHaveBeenCalledWith('123456')
    expect(container.querySelectorAll('.lg-otp-cell[data-filled]')).toHaveLength(6)
  })

  it('accepts a pasted code', async () => {
    const user = userEvent.setup()
    render(<OTPField aria-label="Code" length={4} mode="alphanumeric" />)
    const input = screen.getByRole('textbox')
    await user.click(input)
    await user.paste('ab-12x')
    expect(input).toHaveValue('AB12')
  })
})
