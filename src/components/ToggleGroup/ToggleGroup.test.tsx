import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ToggleGroup, ToggleGroupItem } from './ToggleGroup'

describe('ToggleGroup', () => {
  it('keeps one item on in single mode', async () => {
    const user = userEvent.setup()
    render(
      <ToggleGroup type="single" defaultValue="left" aria-label="Alignment">
        <ToggleGroupItem value="left">左</ToggleGroupItem>
        <ToggleGroupItem value="center">中</ToggleGroupItem>
      </ToggleGroup>,
    )
    await user.click(screen.getByRole('radio', { name: '中' }))
    expect(screen.getByRole('radio', { name: '中' })).toHaveAttribute('data-state', 'on')
    expect(screen.getByRole('radio', { name: '左' })).toHaveAttribute('data-state', 'off')
  })
})
