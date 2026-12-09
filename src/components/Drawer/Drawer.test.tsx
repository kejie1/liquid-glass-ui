import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from './Drawer'

describe('Drawer', () => {
  it('opens from the left with a width, as a named dialog without a grabber', async () => {
    const user = userEvent.setup()
    render(
      <Drawer>
        <DrawerTrigger>Menu</DrawerTrigger>
        <DrawerContent side="left" size={320}>
          <DrawerTitle>Settings</DrawerTitle>
          <DrawerDescription>Navigation</DrawerDescription>
        </DrawerContent>
      </Drawer>,
    )
    await user.click(screen.getByRole('button', { name: 'Menu' }))
    const dialog = await screen.findByRole('dialog', { name: 'Settings' })
    expect(dialog).toHaveAttribute('data-side', 'left')
    expect(dialog).toHaveClass('lg-drawer')
    expect(dialog.style.getPropertyValue('--lg-drawer-size')).toBe('320px')
    expect(dialog.querySelector('.lg-sheet-grabber')).toBeNull()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('defaults to the right side', async () => {
    render(
      <Drawer defaultOpen>
        <DrawerContent>
          <DrawerTitle>Info</DrawerTitle>
          <DrawerDescription>Details</DrawerDescription>
        </DrawerContent>
      </Drawer>,
    )
    expect(await screen.findByRole('dialog', { name: 'Info' })).toHaveAttribute(
      'data-side',
      'right',
    )
  })
})
