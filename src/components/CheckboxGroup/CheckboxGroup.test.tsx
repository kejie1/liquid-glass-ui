import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CheckboxGroup, CheckboxGroupItem, CheckboxGroupParent } from './CheckboxGroup'

describe('CheckboxGroup', () => {
  it('drives a mixed parent and selects all from it', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <CheckboxGroup
        aria-label="Toppings"
        allValues={['a', 'b']}
        defaultValue={['a']}
        onValueChange={onValueChange}
      >
        <CheckboxGroupParent label="全选" />
        <CheckboxGroupItem value="a" label="Cheese" />
        <CheckboxGroupItem value="b" label="蘑菇" />
      </CheckboxGroup>,
    )
    const parent = screen.getByRole('checkbox', { name: '全选' })
    expect(parent).toHaveAttribute('aria-checked', 'mixed')
    await user.click(parent)
    expect(onValueChange).toHaveBeenLastCalledWith(['a', 'b'])
    expect(parent).toBeChecked()
    await user.click(screen.getByRole('checkbox', { name: '蘑菇' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['a'])
  })
})
