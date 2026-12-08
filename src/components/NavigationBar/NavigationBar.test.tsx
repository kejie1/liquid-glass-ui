import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { NavigationBar, NavigationBarBackButton, NavigationBarButton } from './NavigationBar'

describe('NavigationBar', () => {
  it('shows a large title under the buttons', () => {
    render(
      <NavigationBar
        title="设置"
        titleDisplay="large"
        trailing={<NavigationBarButton prominent>Done</NavigationBarButton>}
      />,
    )
    expect(screen.getByRole('banner')).toHaveAttribute('data-display', 'large')
    expect(screen.getByRole('heading', { level: 1, name: '设置' })).toHaveClass(
      'lg-navbar-largetitle',
    )
    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument()
  })

  it('gives a chevron-only back button a name', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<NavigationBar title="Wi-Fi" leading={<NavigationBarBackButton onClick={onClick} />} />)
    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(onClick).toHaveBeenCalled()
    expect(screen.getByRole('heading', { name: 'Wi-Fi' })).toHaveClass('lg-navbar-title')
  })
})
