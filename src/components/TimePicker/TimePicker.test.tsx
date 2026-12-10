import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Calendar } from '../DatePicker/Calendar'
import { DatePicker } from '../DatePicker/DatePicker'
import { parseISODateTime, toDate, toISODateTime } from '../DatePicker/date'
import { formatTime, hourCycleFor, parseTime, snapMinutes, toISOTime } from './time'
import { TimePicker } from './TimePicker'

describe('time helpers', () => {
  it('parses and prints HH:mm', () => {
    expect(parseTime('09:05')).toEqual({ hours: 9, minutes: 5 })
    expect(parseTime('24:00')).toBeNull()
    expect(parseTime('9:5')).toBeNull()
    expect(parseTime(null)).toBeNull()
    expect(toISOTime({ hours: 7, minutes: 3 })).toBe('07:03')
  })
  it('knows 12- and 24-hour locales and formats either way', () => {
    expect(hourCycleFor('en-US')).toBe(12)
    expect(hourCycleFor('de-DE')).toBe(24)
    expect(formatTime({ hours: 18, minutes: 30 }, 'en-US')).toMatch(/6:30\sPM/)
    expect(formatTime({ hours: 18, minutes: 30 }, 'de-DE')).toBe('18:30')
    expect(formatTime({ hours: 18, minutes: 30 }, 'en-US', 24)).toBe('18:30')
  })
  it('snaps minutes to the step', () => {
    expect(snapMinutes(32, 5)).toBe(30)
    expect(snapMinutes(58, 5)).toBe(55)
    expect(snapMinutes(7, 1)).toBe(7)
  })
  it('parses date-times without time zone drift', () => {
    const d = parseISODateTime('2026-12-18T09:30')!
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([
      2026, 11, 18, 9, 30,
    ])
    expect(parseISODateTime('2026-12-18 23:59:10')?.getMinutes()).toBe(59)
    expect(parseISODateTime('2026-12-18T25:00')).toBeNull()
    expect(parseISODateTime('2026-02-30T10:00')).toBeNull()
    expect(toISODateTime(new Date(2026, 0, 5, 7, 4))).toBe('2026-01-05T07:04')
    expect(toDate('2026-12-18T09:30')?.getHours()).toBe(9)
    expect(toDate('2026-12-18')?.getHours()).toBe(0)
  })
})

describe('TimePicker', () => {
  it('inline: hour, minute and period wheels as spinbuttons (12-hour)', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <TimePicker
        variant="inline"
        defaultValue="09:30"
        onValueChange={onValueChange}
        name="t"
        minuteStep={5}
      />,
    )
    const group = screen.getByRole('group', { name: 'Choose time' })
    const hour = within(group).getByRole('spinbutton', { name: 'Hour' })
    const minute = within(group).getByRole('spinbutton', { name: 'Minute' })
    const period = within(group).getByRole('spinbutton', { name: 'AM/PM' })
    expect(hour).toHaveAttribute('aria-valuetext', '9')
    expect(minute).toHaveAttribute('aria-valuetext', '30')
    expect(period).toHaveAttribute('aria-valuetext', 'AM')
    hour.focus()
    await user.keyboard('{ArrowDown}')
    expect(onValueChange).toHaveBeenLastCalledWith('10:30')
    minute.focus()
    await user.keyboard('{ArrowDown}')
    expect(onValueChange).toHaveBeenLastCalledWith('10:35')
    period.focus()
    await user.keyboard('{ArrowDown}')
    expect(onValueChange).toHaveBeenLastCalledWith('22:35')
    expect(document.querySelector('input[name="t"]')).toHaveValue('22:35')
  })

  it('24-hour locales have no period wheel; End jumps to the last hour', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<TimePicker variant="inline" locale="de-DE" onValueChange={onValueChange} />)
    expect(screen.queryByRole('spinbutton', { name: /AM|PM|Tageszeit/ })).toBeNull()
    const hour = screen.getAllByRole('spinbutton')[0]
    hour.focus()
    await user.keyboard('{End}')
    expect(onValueChange).toHaveBeenLastCalledWith('23:00')
  })

  it('field: opens a popover with the hour wheel focused', async () => {
    const user = userEvent.setup()
    render(<TimePicker aria-label="Alarm" defaultValue="06:45" />)
    const trigger = screen.getByRole('button', { name: /Alarm, 6:45\sAM/ })
    await user.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Choose time' })
    expect(within(dialog).getByRole('spinbutton', { name: 'Hour' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('Calendar month and year view', () => {
  it('the title opens month and year wheels; Enter picks, Escape goes back', async () => {
    const user = userEvent.setup()
    const onMonthChange = vi.fn()
    render(<Calendar today={new Date(2026, 11, 9)} onMonthChange={onMonthChange} />)
    const title = screen.getByRole('button', { name: /December 2026, Choose month and year/ })
    expect(title).toHaveAttribute('aria-expanded', 'false')
    await user.click(title)
    expect(title).toHaveAttribute('aria-expanded', 'true')
    const month = screen.getByRole('spinbutton', { name: 'Month' })
    const year = screen.getByRole('spinbutton', { name: 'Year' })
    expect(month).toHaveAttribute('aria-valuetext', 'December')
    expect(year).toHaveAttribute('aria-valuetext', '2026')
    month.focus()
    await user.keyboard('{ArrowUp}{ArrowUp}')
    year.focus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: /October 2027/ })).toBeInTheDocument()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('grid', { name: 'October 2027' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /October 2027, Choose/ }))
    screen.getByRole('spinbutton', { name: 'Month' }).focus()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: /October 2027, Choose/ })).toHaveFocus()
    expect(screen.queryByRole('spinbutton')).toBeNull()
  })
})

describe('DatePicker withTime', () => {
  it('keeps the time with the date and submits YYYY-MM-DDTHH:mm', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DatePicker
        aria-label="Meeting"
        withTime
        minuteStep={5}
        defaultValue="2026-12-18T09:30"
        today="2026-12-09"
        name="when"
        onValueChange={onValueChange}
      />,
    )
    expect(document.querySelector('input[name="when"]')).toHaveValue('2026-12-18T09:30')
    await user.click(screen.getByRole('button', { name: /Meeting, Dec 18, 2026, 9:30\sAM/ }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: /December 21, 2026/ }))
    // Picking a day keeps the time, and the popover stays open for the time.
    expect(onValueChange.mock.lastCall?.[0]).toEqual(new Date(2026, 11, 21, 9, 30))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    within(dialog).getByRole('spinbutton', { name: 'Minute' }).focus()
    await user.keyboard('{ArrowDown}')
    expect(onValueChange.mock.lastCall?.[0]).toEqual(new Date(2026, 11, 21, 9, 35))
    expect(document.querySelector('input[name="when"]')).toHaveValue('2026-12-21T09:35')
    // Escape in the wheels of the month view goes back to days, not out of the popover.
    await user.click(within(dialog).getByRole('button', { name: /December 2026, Choose/ }))
    within(dialog).getByRole('spinbutton', { name: 'Year' }).focus()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
