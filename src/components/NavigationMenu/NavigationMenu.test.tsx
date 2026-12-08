import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from './NavigationMenu'

describe('NavigationMenu', () => {
  it('opens a section panel from its trigger', async () => {
    const user = userEvent.setup()
    render(
      <NavigationMenu aria-label="主导航">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>产品</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#mac" description="Laptops and desktops">
                Mac
              </NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#support">Support</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    )
    expect(screen.getByRole('navigation', { name: '主导航' })).toBeInTheDocument()
    const trigger = screen.getByRole('button', { name: '产品' })
    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: /Mac/ })).toHaveAttribute('href', '#mac')
    expect(screen.getByRole('link', { name: 'Support' })).toBeInTheDocument()
  })
})
