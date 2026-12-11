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

describe('timeZone', () => {
  // 2026-12-10 18:00 UTC: already the 11th in Auckland and Shanghai, still the 10th in LA.
  const NOW = new Date('2026-12-10T18:00:00Z')
  const dayOf = (name: RegExp) => screen.getByRole('button', { name })

  it('marks today in the zone, not in the browser', () => {
    vi.useFakeTimers({ toFake: ['Date'], now: NOW })
    try {
      const { unmount } = render(<Calendar timeZone="Pacific/Auckland" />)
      expect(dayOf(/December 11, 2026, Today/)).toHaveAttribute('data-today')
      unmount()
      render(<Calendar timeZone="America/Los_Angeles" />)
      expect(dayOf(/December 10, 2026, Today/)).toHaveAttribute('data-today')
      expect(screen.queryByRole('button', { name: /December 11, 2026, Today/ })).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it('reads a Date value, min, max and today as instants in the zone', () => {
    render(
      <Calendar
        timeZone="Pacific/Kiritimati" // +14: this instant is Dec 11 08:00 there
        value={NOW}
        today={NOW}
        min={new Date('2026-12-10T12:00:00Z')} // Dec 11 02:00 there
        max="2026-12-20"
      />,
    )
    expect(dayOf(/December 11, 2026, Today/).closest('td')).toHaveAttribute('aria-selected', 'true')
    expect(dayOf(/December 10, 2026/)).toBeDisabled()
    expect(dayOf(/December 11, 2026/)).toBeEnabled()
    expect(dayOf(/December 20, 2026/)).toBeEnabled()
    expect(dayOf(/December 21, 2026/)).toBeDisabled()
  })

  it('hands isDateDisabled the calendar day, whatever the zone', () => {
    const seen: number[] = []
    render(
      <Calendar
        timeZone="Asia/Kolkata"
        defaultMonth={new Date(2026, 11, 1)}
        today="2026-12-09"
        isDateDisabled={(d) => {
          if (d.getDate() === 13) seen.push(d.getDay())
          return d.getDay() === 0
        }}
      />,
    )
    expect(seen[0]).toBe(0) // 13 December 2026 is a Sunday
    expect(dayOf(/December 13, 2026/)).toBeDisabled()
    expect(dayOf(/December 14, 2026/)).toBeEnabled()
  })

  it('gives the start of the chosen day in the zone from a Calendar', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Calendar
        timeZone="Asia/Kolkata"
        today="2026-12-09"
        defaultMonth={new Date(2026, 11, 1)}
        onValueChange={onValueChange}
      />,
    )
    await user.click(dayOf(/December 14, 2026/))
    expect(onValueChange).toHaveBeenLastCalledWith(new Date('2026-12-13T18:30:00Z'))
  })

  it('shows the same text for the same instant everywhere', () => {
    const { unmount } = render(<DatePicker aria-label="d" timeZone="Asia/Tokyo" value={NOW} />)
    expect(screen.getByRole('button', { name: 'd, Dec 11, 2026' })).toBeInTheDocument()
    unmount()
    render(<DatePicker aria-label="d" timeZone="America/Los_Angeles" value={NOW} />)
    expect(screen.getByRole('button', { name: 'd, Dec 10, 2026' })).toBeInTheDocument()
  })

  it('shows and submits the wall clock of the zone with withTime', () => {
    const { container } = render(
      <DatePicker
        aria-label="d"
        withTime
        name="when"
        timeZone="Asia/Kolkata"
        value={new Date('2026-12-10T04:00:00Z')}
      />,
    )
    expect(screen.getByRole('button', { name: /d, Dec 10, 2026,? 9:30\sAM/ })).toBeInTheDocument()
    expect(container.querySelector('input[name="when"]')).toHaveValue('2026-12-10T09:30')
  })

  it('keeps the time when a day is picked and gives the instant and strings', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DatePicker
        aria-label="d"
        withTime
        timeZone="Asia/Kolkata"
        defaultValue="2026-12-18T09:30"
        onValueChange={onValueChange}
      />,
    )
    await user.click(screen.getByRole('button', { name: /^d,/ }))
    await user.click(await screen.findByRole('button', { name: /December 20, 2026/ }))
    expect(onValueChange).toHaveBeenLastCalledWith(new Date('2026-12-20T04:00:00Z'), {
      timeZone: 'Asia/Kolkata',
      value: '2026-12-20T09:30',
      iso: '2026-12-20T09:30:00+05:30',
    })
  })

  it('moves a skipped time forward when the picked day has a gap (America/New_York)', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DatePicker
        aria-label="d"
        withTime
        timeZone="America/New_York"
        defaultValue="2026-03-07T02:30"
        onValueChange={onValueChange}
      />,
    )
    await user.click(screen.getByRole('button', { name: /^d,/ }))
    await user.click(await screen.findByRole('button', { name: /March 8, 2026/ }))
    const [date, details] = onValueChange.mock.calls.at(-1)!
    expect(date).toEqual(new Date('2026-03-08T07:30:00Z'))
    expect(details.iso).toBe('2026-03-08T03:30:00-04:00')
    expect(details.value).toBe('2026-03-08T03:30')
  })

  it('picks a range of whole days in the zone', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DatePicker
        aria-label="Trip"
        mode="range"
        timeZone="Asia/Kolkata"
        today="2026-12-09"
        onValueChange={onValueChange}
      />,
    )
    await user.click(screen.getByRole('button', { name: /Trip/ }))
    await user.click(await screen.findByRole('button', { name: /December 14, 2026/ }))
    await user.click(screen.getByRole('button', { name: /December 16, 2026/ }))
    expect(onValueChange).toHaveBeenLastCalledWith(
      { from: new Date('2026-12-13T18:30:00Z'), to: new Date('2026-12-15T18:30:00Z') },
      {
        timeZone: 'Asia/Kolkata',
        value: { from: '2026-12-14', to: '2026-12-16' },
        iso: { from: '2026-12-14T00:00:00+05:30', to: '2026-12-16T00:00:00+05:30' },
      },
    )
  })

  it('falls back to the local zone for an unknown name', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<DatePicker aria-label="d" timeZone="Mars/Olympus" defaultValue="2026-12-18" />)
    expect(screen.getByRole('button', { name: 'd, Dec 18, 2026' })).toBeInTheDocument()
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })

  it('changes nothing without a timeZone', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DatePicker
        aria-label="d"
        withTime
        today={TODAY}
        defaultValue="2026-12-18T09:30"
        onValueChange={onValueChange}
      />,
    )
    await user.click(screen.getByRole('button', { name: /^d,/ }))
    await user.click(await screen.findByRole('button', { name: /December 20, 2026/ }))
    expect(onValueChange.mock.calls.at(-1)![0]).toEqual(new Date(2026, 11, 20, 9, 30))
    expect(onValueChange.mock.calls.at(-1)![1]).toMatchObject({ value: '2026-12-20T09:30' })
  })
})
