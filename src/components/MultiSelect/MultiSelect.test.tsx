import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Field, FieldError, FieldLabel } from '../Field'
import { Form } from '../Form'
import { MultiSelect, type MultiSelectItem } from './MultiSelect'

const options: MultiSelectItem[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'pear', label: 'Pear' },
  { value: 'plum', label: 'Plum' },
  { value: 'kiwi', label: 'Kiwi', disabled: true },
]

const trigger = () => screen.getByRole('combobox', { name: 'Fruit' })

describe('MultiSelect', () => {
  it('toggles several options and keeps the menu open', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<MultiSelect aria-label="Fruit" options={options} onValueChange={onValueChange} />)
    expect(trigger()).toHaveTextContent('Select…')
    await user.click(trigger())
    await user.click(await screen.findByRole('option', { name: 'Apple' }))
    await user.click(screen.getByRole('option', { name: 'Plum' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['apple', 'plum'])
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Apple' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true')
    await user.click(screen.getByRole('option', { name: 'Apple' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['plum'])
  })

  it('is controlled by value', async () => {
    const user = userEvent.setup()
    render(<MultiSelect aria-label="Fruit" options={options} value={['pear']} />)
    await user.click(trigger())
    await user.click(await screen.findByRole('option', { name: 'Apple' }))
    expect(trigger()).toHaveTextContent('Pear')
    expect(trigger()).not.toHaveTextContent('Apple')
  })

  it('does not select disabled options', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<MultiSelect aria-label="Fruit" options={options} onValueChange={onValueChange} />)
    await user.click(trigger())
    await user.click(await screen.findByRole('option', { name: 'Kiwi' }))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('collapses extra chips into +N and removes with the × button', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <MultiSelect
        aria-label="Fruit"
        options={options}
        defaultValue={['apple', 'pear', 'plum']}
        onValueChange={onValueChange}
      />,
    )
    expect(trigger()).toHaveTextContent('Apple')
    expect(trigger()).toHaveTextContent('Pear')
    expect(trigger()).not.toHaveTextContent('Plum')
    expect(trigger()).toHaveTextContent('+1')
    await user.click(screen.getByRole('button', { name: 'Remove Apple' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['pear', 'plum'])
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('honours maxDisplay', () => {
    render(
      <MultiSelect
        aria-label="Fruit"
        options={options}
        maxDisplay={1}
        defaultValue={['apple', 'pear', 'plum']}
      />,
    )
    expect(trigger()).toHaveTextContent('+2')
  })

  it('clears everything with the clear button', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <MultiSelect
        aria-label="Fruit"
        options={options}
        defaultValue={['apple', 'pear']}
        onValueChange={onValueChange}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Clear all' }))
    expect(onValueChange).toHaveBeenLastCalledWith([])
    expect(trigger()).toHaveTextContent('Select…')
  })

  it('supports the keyboard: open, move, toggle, Backspace, Escape', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<MultiSelect aria-label="Fruit" options={options} onValueChange={onValueChange} />)
    await user.tab()
    expect(trigger()).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard(' ')
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith(['apple', 'pear'])
    expect(trigger()).toHaveAttribute('aria-activedescendant')
    await user.keyboard('{Backspace}')
    expect(onValueChange).toHaveBeenLastCalledWith(['apple'])
    await user.keyboard('{Escape}')
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
  })

  it('walks chips with the arrow keys and removes the focused one', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <MultiSelect
        aria-label="Fruit"
        options={options}
        defaultValue={['apple', 'pear']}
        onValueChange={onValueChange}
      />,
    )
    await user.tab()
    await user.keyboard('{ArrowLeft}{ArrowLeft}{Backspace}')
    expect(onValueChange).toHaveBeenLastCalledWith(['pear'])
  })

  it('filters when searchable', async () => {
    const user = userEvent.setup()
    render(<MultiSelect aria-label="Fruit" options={options} searchable />)
    await user.click(trigger())
    const search = await screen.findByRole('searchbox')
    await user.type(search, 'um')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Plum'])
    await user.clear(search)
    await user.type(search, 'zzz')
    expect(screen.getByText('No results')).toBeInTheDocument()
  })

  it('has a select-all row with a mixed state', async () => {
    const user = userEvent.setup()
    render(<MultiSelect aria-label="Fruit" options={options} selectAll defaultValue={['apple']} />)
    await user.click(trigger())
    const all = await screen.findByRole('option', { name: 'Select all' })
    expect(all).toHaveAttribute('aria-checked', 'mixed')
    await user.click(all)
    expect(all).toHaveAttribute('aria-checked', 'true')
    expect(trigger()).toHaveTextContent('+1')
    await user.click(all)
    expect(all).toHaveAttribute('aria-checked', 'false')
    expect(trigger()).toHaveTextContent('Select…')
  })

  it('disables the rest once max is reached', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <MultiSelect
        aria-label="Fruit"
        options={options}
        max={2}
        defaultValue={['apple', 'pear']}
        onValueChange={onValueChange}
      />,
    )
    await user.click(trigger())
    const plum = await screen.findByRole('option', { name: 'Plum' })
    expect(plum).toHaveAttribute('aria-disabled', 'true')
    await user.click(plum)
    expect(onValueChange).not.toHaveBeenCalled()
    await user.click(screen.getByRole('option', { name: 'Apple' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['pear'])
  })

  it('groups options under labels', async () => {
    const user = userEvent.setup()
    render(
      <MultiSelect
        aria-label="Food"
        options={[
          { label: 'Fruit', options: [{ value: 'a', label: 'Apple' }] },
          { label: '蔬菜', options: [{ value: 'k', label: '羽衣甘蓝' }] },
        ]}
      />,
    )
    await user.click(screen.getByRole('combobox', { name: 'Food' }))
    expect(await screen.findByRole('group', { name: 'Fruit' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '蔬菜' })).toContainElement(
      screen.getByRole('option', { name: '羽衣甘蓝' }),
    )
  })

  it('submits one hidden input per value inside a Form', () => {
    const { container } = render(
      <Form aria-label="Prefs">
        <Field name="fruit">
          <FieldLabel>Fruit</FieldLabel>
          <MultiSelect options={options} defaultValue={['apple', 'plum']} />
        </Field>
      </Form>,
    )
    const form = container.querySelector('form') as HTMLFormElement
    expect(new FormData(form).getAll('fruit')).toEqual(['apple', 'plum'])
    expect(screen.getByRole('combobox', { name: 'Fruit' })).toBeInTheDocument()
  })

  it('wires the Field error and invalid state', () => {
    render(
      <Field name="fruit" invalid error="Pick one.">
        <FieldLabel>Fruit</FieldLabel>
        <MultiSelect options={options} />
        <FieldError />
      </Field>,
    )
    const box = screen.getByRole('combobox', { name: 'Fruit' })
    expect(box).toHaveAttribute('aria-invalid', 'true')
    expect(within(document.body).getByText('Pick one.')).toBeInTheDocument()
    expect(box.getAttribute('aria-describedby')).toContain('error')
  })

  it('does nothing when disabled', async () => {
    const user = userEvent.setup()
    render(<MultiSelect aria-label="Fruit" options={options} disabled defaultValue={['apple']} />)
    await user.click(trigger())
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Clear all' })).not.toBeInTheDocument()
    expect(trigger()).toHaveAttribute('aria-disabled', 'true')
  })

  it('works controlled from a parent', async () => {
    const user = userEvent.setup()
    function Parent() {
      const [v, setV] = useState<string[]>(['plum'])
      return (
        <>
          <MultiSelect aria-label="Fruit" options={options} value={v} onValueChange={setV} />
          <output>{v.join(',')}</output>
        </>
      )
    }
    render(<Parent />)
    await user.click(trigger())
    fireEvent.click(await screen.findByRole('option', { name: 'Apple' }))
    expect(screen.getByRole('status')).toHaveTextContent('plum,apple')
  })
})
