import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Toolbar, ToolbarButton } from './Toolbar'

describe('Toolbar', () => {
  it('invokes a toolbar button', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Toolbar aria-label="Format">
        <ToolbarButton aria-label="Bold" onClick={onClick}>
          B
        </ToolbarButton>
      </Toolbar>,
    )
    await user.click(screen.getByRole('button', { name: 'Bold' }))
    expect(onClick).toHaveBeenCalledOnce()
  })
})
