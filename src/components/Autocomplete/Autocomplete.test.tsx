import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Autocomplete } from './Autocomplete'

describe('Autocomplete', () => {
  it('keeps free text and fills a picked suggestion', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Autocomplete
        aria-label="City"
        options={[
          { value: 'sh', label: '上海' },
          { value: 'sz', label: '深圳' },
        ]}
        onValueChange={onValueChange}
      />,
    )
    const input = screen.getByRole('combobox', { name: 'City' })
    await user.type(input, 'Hangzhou')
    expect(input).toHaveValue('Hangzhou')
    expect(screen.getByText('No results')).toBeInTheDocument()
    await user.clear(input)
    await user.type(input, '深')
    await user.click(screen.getByRole('option', { name: '深圳' }))
    expect(input).toHaveValue('深圳')
    expect(onValueChange).toHaveBeenLastCalledWith('深圳')
  })
})
