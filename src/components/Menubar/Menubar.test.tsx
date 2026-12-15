import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from './Menubar'

describe('Menubar', () => {
  it('opens a menu and moves to the next with the arrow keys', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>文件</MenubarTrigger>
          <MenubarContent>
            <MenubarItem onSelect={onSelect}>新建</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Undo</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    )
    expect(screen.getByRole('menubar')).toBeInTheDocument()
    await user.click(screen.getByRole('menuitem', { name: '文件' }))
    await user.click(await screen.findByRole('menuitem', { name: '新建' }))
    expect(onSelect).toHaveBeenCalled()
    await user.click(screen.getByRole('menuitem', { name: '文件' }))
    await user.keyboard('{ArrowRight}')
    expect(await screen.findByRole('menuitem', { name: 'Undo' })).toBeInTheDocument()
  })

  it('toggles checkbox items that use defaultChecked', async () => {
    const user = userEvent.setup()
    render(
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem defaultChecked>Sidebar</MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    )
    await user.click(screen.getByRole('menuitem', { name: 'View' }))
    const item = await screen.findByRole('menuitemcheckbox', { name: 'Sidebar' })
    expect(item).toBeChecked()
    await user.click(item)
    await user.click(screen.getByRole('menuitem', { name: 'View' }))
    expect(await screen.findByRole('menuitemcheckbox', { name: 'Sidebar' })).not.toBeChecked()
  })
})
