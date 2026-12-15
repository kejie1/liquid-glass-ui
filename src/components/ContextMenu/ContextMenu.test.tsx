import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from './ContextMenu'

describe('ContextMenu', () => {
  it('opens on a context-menu gesture', async () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Photo</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem tone="destructive">删除</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    )
    fireEvent.contextMenu(screen.getByText('Photo'), { clientX: 20, clientY: 20 })
    const item = await screen.findByRole('menuitem', { name: '删除' })
    expect(item).toHaveAttribute('data-tone', 'destructive')
  })

  it("keeps a checkbox item's state with defaultChecked", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(
      <ContextMenu>
        <ContextMenuTrigger>Photo</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuCheckboxItem onCheckedChange={onCheckedChange}>
            Favorite
          </ContextMenuCheckboxItem>
        </ContextMenuContent>
      </ContextMenu>,
    )
    const open = () =>
      fireEvent.contextMenu(screen.getByText('Photo'), { clientX: 20, clientY: 20 })
    open()
    const item = await screen.findByRole('menuitemcheckbox', { name: 'Favorite' })
    expect(item).not.toBeChecked()
    await user.click(item)
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
    open()
    expect(await screen.findByRole('menuitemcheckbox', { name: 'Favorite' })).toBeChecked()
  })
})
