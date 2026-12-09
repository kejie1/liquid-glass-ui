import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Combobox } from './Combobox'

const parks = [
  { value: 'yose', label: 'Yosemite' },
  { value: 'zion', label: 'Zion' },
  { value: 'jiuz', label: '九寨沟' },
]

describe('Combobox', () => {
  it('filters as you type and picks with the keyboard', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Combobox aria-label="Park" options={parks} onValueChange={onValueChange} />)
    const input = screen.getByRole('combobox', { name: 'Park' })
    await user.type(input, '九')
    expect(input).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    await user.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenCalledWith('jiuz')
    expect(input).toHaveValue('九寨沟')
  })

  it('opens with ArrowDown and marks the selected option', async () => {
    const user = userEvent.setup()
    render(<Combobox aria-label="Park" options={parks} defaultValue="zion" />)
    const input = screen.getByRole('combobox')
    await user.click(input)
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('option', { name: 'Zion' })).toHaveAttribute('aria-selected', 'true')
  })

  it('announces "no results" as a status, not as an empty listbox', async () => {
    const user = userEvent.setup()
    render(<Combobox aria-label="Park" options={parks} emptyText="No parks" />)
    await user.type(screen.getByRole('combobox', { name: 'Park' }), 'qqq')
    expect(screen.getByRole('status')).toHaveTextContent('No parks')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})
