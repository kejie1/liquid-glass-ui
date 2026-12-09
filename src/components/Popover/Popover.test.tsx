import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from './Popover'

describe('Popover', () => {
  it('opens from its trigger and closes on Escape', async () => {
    const user = userEvent.setup()
    render(
      <Popover>
        <PopoverTrigger>Details</PopoverTrigger>
        <PopoverContent aria-label="Trail details">
          <PopoverTitle>Mist Trail</PopoverTitle>
        </PopoverContent>
      </Popover>,
    )
    await user.click(screen.getByRole('button', { name: 'Details' }))
    expect(await screen.findByRole('dialog', { name: 'Trail details' })).toHaveTextContent(
      'Mist Trail',
    )
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('is named by its title, else by its trigger', async () => {
    const user = userEvent.setup()
    const { unmount } = render(
      <Popover>
        <PopoverTrigger>Details</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Mist Trail</PopoverTitle>
        </PopoverContent>
      </Popover>,
    )
    await user.click(screen.getByRole('button', { name: 'Details' }))
    expect(await screen.findByRole('dialog', { name: 'Mist Trail' })).toBeInTheDocument()
    unmount()
    render(
      <Popover>
        <PopoverTrigger>Filters</PopoverTrigger>
        <PopoverContent>Body only</PopoverContent>
      </Popover>,
    )
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    expect(await screen.findByRole('dialog', { name: 'Filters' })).toBeInTheDocument()
  })
})
