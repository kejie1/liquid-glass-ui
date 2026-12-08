import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { RadioGroup, RadioGroupItem } from './RadioGroup'

describe('RadioGroup', () => {
  it('selects the item whose label is clicked', async () => {
    const user = userEvent.setup()
    render(
      <RadioGroup aria-label="Route" defaultValue="car">
        <RadioGroupItem value="car" label="Drive" />
        <RadioGroupItem value="walk" label="步行" />
      </RadioGroup>,
    )
    expect(screen.getByRole('radio', { name: 'Drive' })).toBeChecked()
    await user.click(screen.getByText('步行'))
    expect(screen.getByRole('radio', { name: '步行' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Drive' })).not.toBeChecked()
  })
})
