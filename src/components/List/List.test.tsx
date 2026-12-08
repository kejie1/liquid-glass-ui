import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Switch } from '../Switch'
import { List, ListItem, ListSection } from './List'

describe('List', () => {
  it('renders grouped rows as buttons, links and static rows', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <List>
        <ListSection header="网络" footer="Footer text">
          <ListItem accessory={<Switch aria-label="飞行模式" />}>飞行模式</ListItem>
          <ListItem detail="Home" accessory="chevron" onClick={onClick}>
            Wi-Fi
          </ListItem>
          <ListItem href="#bt" detail="On" accessory="chevron">
            Bluetooth
          </ListItem>
        </ListSection>
      </List>,
    )
    expect(screen.getByRole('heading', { name: '网络' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    await user.click(screen.getByRole('button', { name: /Wi-Fi/ }))
    expect(onClick).toHaveBeenCalled()
    expect(screen.getByRole('link', { name: /Bluetooth/ })).toHaveAttribute('href', '#bt')
    expect(screen.getByRole('switch', { name: '飞行模式' })).toBeInTheDocument()
  })
})
