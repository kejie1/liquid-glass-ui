import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TabBar, TabBarItem } from './TabBar'

describe('TabBar', () => {
  it('selects a tab with click and arrow keys', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <TabBar defaultValue="home" onValueChange={onValueChange} aria-label="Sections">
        <TabBarItem value="home" label="Home" />
        <TabBarItem value="search" label="Search" />
      </TabBar>,
    )
    await user.click(screen.getByRole('tab', { name: 'Search' }))
    expect(onValueChange).toHaveBeenCalledWith('search')
    screen.getByRole('tab', { name: 'Search' }).focus()
    await user.keyboard('{ArrowLeft}')
    expect(onValueChange).toHaveBeenCalledWith('home')
  })
})
