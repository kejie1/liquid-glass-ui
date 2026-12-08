import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from './ContextMenu'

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
})
