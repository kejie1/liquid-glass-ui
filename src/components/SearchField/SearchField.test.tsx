import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SearchField } from './SearchField'

describe('SearchField', () => {
  it('shows a clear button once there is text, and clears it', async () => {
    const user = userEvent.setup()
    const onClear = vi.fn()
    render(<SearchField aria-label="搜索" placeholder="搜索" onClear={onClear} />)
    const input = screen.getByRole('searchbox', { name: '搜索' })
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument()
    await user.type(input, 'Half Dome')
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(input).toHaveValue('')
    expect(input).toHaveFocus()
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it('clears on Escape', async () => {
    const user = userEvent.setup()
    render(<SearchField aria-label="Search" defaultValue="trail" />)
    const input = screen.getByRole('searchbox')
    await user.click(input)
    await user.keyboard('{Escape}')
    expect(input).toHaveValue('')
  })
})
