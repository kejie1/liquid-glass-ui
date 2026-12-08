import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Form } from './Form'

describe('Form', () => {
  it('submits like a form', () => {
    const onSubmit = vi.fn((event) => event.preventDefault())
    render(
      <Form aria-label="Sign in" onSubmit={onSubmit}>
        <button type="submit">Go</button>
      </Form>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Go' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('form', { name: 'Sign in' })).toBeInTheDocument()
  })
})
