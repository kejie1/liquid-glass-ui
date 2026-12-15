import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './DropdownMenu'

describe('DropdownMenu', () => {
  it('opens, toggles a checkbox item, and selects an item', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>More</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem checked>Show Map</DropdownMenuCheckboxItem>
          <DropdownMenuItem onSelect={onSelect} shortcut="⌘C">
            拷贝
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await user.click(screen.getByRole('button', { name: 'More' }))
    expect(await screen.findByRole('menuitemcheckbox', { name: 'Show Map' })).toBeChecked()
    await user.click(screen.getByRole('menuitem', { name: /拷贝/ }))
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('keeps its own state with defaultChecked, and stays put when controlled', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>More</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem defaultChecked onCheckedChange={onCheckedChange}>
            Show Map
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem>Grid</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={false}>Locked</DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    const open = async () => {
      await user.click(screen.getByRole('button', { name: 'More' }))
      return (name: string) => screen.findByRole('menuitemcheckbox', { name })
    }
    let item = await open()
    expect(await item('Show Map')).toBeChecked()
    expect(await item('Grid')).not.toBeChecked()
    await user.click(await item('Show Map'))
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
    item = await open()
    expect(await item('Show Map')).not.toBeChecked()
    await user.click(await item('Grid'))
    item = await open()
    expect(await item('Grid')).toBeChecked()
    await user.click(await item('Locked'))
    item = await open()
    expect(await item('Locked')).not.toBeChecked()
  })
})
