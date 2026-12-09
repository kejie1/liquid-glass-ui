import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PageControl } from './PageControl'

describe('PageControl', () => {
  it('marks the current page and moves with the arrow keys', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<PageControl count={4} defaultValue={1} onValueChange={onValueChange} />)
    const current = screen.getByRole('button', { name: 'Page 2 of 4' })
    expect(current).toHaveAttribute('aria-current', 'page')
    await user.tab()
    expect(current).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(onValueChange).toHaveBeenLastCalledWith(2)
    expect(screen.getByRole('button', { name: 'Page 3 of 4' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Page 1 of 4' }))
    expect(onValueChange).toHaveBeenLastCalledWith(0)
  })

  it('exposes the on-media variant for styling', () => {
    render(<PageControl count={3} variant="onMedia" platter />)
    const group = screen.getByRole('group', { name: 'Pages' })
    expect(group).toHaveAttribute('data-variant', 'onMedia')
    expect(group).toHaveAttribute('data-platter')
  })
})
