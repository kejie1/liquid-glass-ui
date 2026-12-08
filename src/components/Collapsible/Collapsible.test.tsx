import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './Collapsible'

describe('Collapsible', () => {
  it('discloses its panel', async () => {
    const user = userEvent.setup()
    render(
      <Collapsible>
        <CollapsibleTrigger>高级选项</CollapsibleTrigger>
        <CollapsibleContent>Proxy settings</CollapsibleContent>
      </Collapsible>,
    )
    const trigger = screen.getByRole('button', { name: '高级选项' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Proxy settings')).toBeVisible()
  })
})
