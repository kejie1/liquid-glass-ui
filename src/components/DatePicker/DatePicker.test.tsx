import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Field, FieldLabel } from '../Field'
import { Calendar } from './Calendar'
import { DatePicker } from './DatePicker'
import { addMonths, monthGrid, parseISODate, toISODate, weekStartFor } from './date'

const TODAY = new Date(2026, 11, 9)

describe('date helpers', () => {
  it('formats and parses ISO dates, and clamps month arithmetic', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05')
    expect(parseISODate('2026-02-30')).toBeNull()
    expect(parseISODate('2026-12-09')?.getDate()).toBe(9)
    expect(toISODate(addMonths(new Date(2026, 0, 31), 1))).toBe('2026-02-28')
  })
  it('knows the first day of the week', () => {
    expect(weekStartFor('en-US')).toBe(0)
    expect(weekStartFor('zh-CN')).toBe(1)
  })
  it('lays a month out in weeks', () => {
    const weeks = monthGrid(new Date(2026, 11, 1), 0)
    // 1 Dec 2026 is a Tuesday.
    expect(weeks[0].slice(0, 2)).toEqual([null, null])
    expect(weeks[0][2]?.getDate()).toBe(1)
    expect(monthGrid(new Date(2026, 1, 1), 0, true)).toHaveLength(6)
  })
})

describe('Calendar', () => {
  it('is a labelled grid with today marked and the selection exposed', () => {
    render(<Calendar today={TODAY} defaultValue={new Date(2026, 11, 18)} />)
    const grid = screen.getByRole('grid', { name: 'December 2026' })
    expect(grid).toBeInTheDocument()
    const today = screen.getByRole('button', { name: /December 9, 2026, Today/ })
    expect(today).toHaveAttribute('aria-current', 'date')
    const chosen = screen.getByRole('button', { name: /December 18, 2026/ })
    expect(chosen.closest('td')).toHaveAttribute('aria-selected', 'true')
    // Roving tabindex: only the chosen day is in the tab order.
    expect(chosen).toHaveAttribute('tabindex', '0')
    expect(today).toHaveAttribute('tabindex', '-1')
  })

  it('moves by day, week and month from the keyboard and picks with Enter', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Calendar today={TODAY} defaultValue={TODAY} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('button', { name: /December 9, 2026/ }))
    onValueChange.mockClear()
    await user.keyboard('{ArrowRight}{ArrowDown}')
    expect(document.activeElement).toHaveAccessibleName(/December 17, 2026/)
    await user.keyboard('{PageDown}')
    expect(screen.getByRole('grid', { name: 'January 2027' })).toBeInTheDocument()
    expect(document.activeElement).toHaveAccessibleName(/January 17, 2027/)
    await user.keyboard('{Home}')
    expect(document.activeElement).toHaveAccessibleName(/Sunday, January 17, 2027/)
    await user.keyboard('{End}{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2027, 0, 23))
  })

  it('selects a range in two clicks and skips disabled days', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Calendar
        mode="range"
        today={TODAY}
        min={TODAY}
        defaultMonth={TODAY}
        onValueChange={onValueChange}
      />,
    )
    expect(screen.getByRole('button', { name: /December 8, 2026/ })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: /December 14, 2026/ }))
    await user.click(screen.getByRole('button', { name: /December 19, 2026/ }))
    expect(onValueChange).toHaveBeenLastCalledWith({
      from: new Date(2026, 11, 14),
      to: new Date(2026, 11, 19),
    })
    expect(screen.getByRole('button', { name: /December 16, 2026/ }).closest('td')).toHaveAttribute(
      'data-band',
      'middle',
    )
  })

  it('speaks Chinese and starts the week on Monday in zh-CN', () => {
    render(<Calendar locale="zh-CN" today={TODAY} />)
    expect(screen.getByRole('grid', { name: '2026年12月' })).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader')[0]).toHaveAttribute('abbr', '星期一')
    expect(screen.getByRole('button', { name: '上个月' })).toBeInTheDocument()
  })
})

describe('DatePicker', () => {
  it('opens a calendar from a labelled field, picks a day, closes and submits ISO', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <Field name="checkin">
          <FieldLabel>Check-in</FieldLabel>
          <DatePicker today={TODAY} />
        </Field>
      </form>,
    )
    const trigger = screen.getByRole('button', { name: 'Check-in Select date' })
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    await user.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Choose date' })
    expect(dialog).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /December 18, 2026/ }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Check-in Dec 18, 2026' })).toBeInTheDocument()
    expect(container.querySelector('input[name="checkin"]')).toHaveValue('2026-12-18')
  })

  it('shows a range and keeps the popover open until both ends are chosen', async () => {
    const user = userEvent.setup()
    render(<DatePicker mode="range" aria-label="Trip" today={TODAY} locale="en-US" />)
    await user.click(screen.getByRole('button', { name: /Trip/ }))
    await user.click(await screen.findByRole('button', { name: /December 14, 2026/ }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /December 16, 2026/ }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Trip, Dec 14\s–\s16, 2026/ })).toBeInTheDocument()
  })

  it('has a compact variant', () => {
    render(<DatePicker variant="compact" aria-label="Starts" today={TODAY} defaultValue={TODAY} />)
    expect(screen.getByRole('button', { name: 'Starts, Dec 9, 2026' })).toHaveClass(
      'lg-datepicker-compact',
    )
  })
})
