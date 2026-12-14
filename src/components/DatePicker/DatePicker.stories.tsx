import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Field, FieldDescription, FieldError, FieldLabel } from '../Field'
import { List, ListItem, ListSection } from '../List'
import { Calendar } from './Calendar'
import { DatePicker } from './DatePicker'
import type { DateRange } from './date'

const meta = {
  title: 'Forms/DatePicker',
  component: DatePicker,
} satisfies Meta<typeof DatePicker>
export default meta
type Story = StoryObj<typeof meta>

// Today's date (midnight). The browser tests pin the clock to 2026-12-09, so their screenshots
// stay the same every day.
const now = new Date()
const TODAY = new Date(now.getFullYear(), now.getMonth(), now.getDate())
/** A day of this month, or of the month `monthOffset` months away. */
const d = (day: number, monthOffset = 0) =>
  new Date(TODAY.getFullYear(), TODAY.getMonth() + monthOffset, day)

function Inline({ children }: { children: React.ReactNode }) {
  return (
    <div className="lg-standard" style={{ padding: '14px 10px 10px', width: 'max-content' }}>
      {children}
    </div>
  )
}

export const InlineCalendar: Story = {
  render: () => (
    <Inline>
      <Calendar aria-label="Date" today={TODAY} defaultValue={d(18)} />
    </Inline>
  ),
}

export const InlineRange: Story = {
  render: () => {
    function Demo() {
      const [range, setRange] = useState<DateRange>({ from: d(14), to: d(19) })
      return (
        <Inline>
          <Calendar
            aria-label="Trip dates"
            mode="range"
            today={TODAY}
            value={range}
            onValueChange={setRange}
            min={TODAY}
          />
        </Inline>
      )
    }
    return <Demo />
  },
}

export const InlineCJK: Story = {
  render: () => (
    <Inline>
      <Calendar
        aria-label="日期"
        locale="zh-CN"
        today={TODAY}
        defaultValue={d(25)}
        isDateDisabled={(date) => date.getDay() === 0}
      />
    </Inline>
  ),
}

export const Fields: Story = {
  render: () => (
    <div style={{ width: 360, display: 'grid', gap: 22 }}>
      <Field>
        <FieldLabel>Check-in</FieldLabel>
        <DatePicker today={TODAY} defaultValue={d(18)} />
        <FieldDescription>Arrive after 3 PM.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Trip</FieldLabel>
        <DatePicker mode="range" today={TODAY} defaultValue={{ from: d(22), to: d(27) }} />
      </Field>
      <Field invalid error="请选择出发日期。" required>
        <FieldLabel>出发日期</FieldLabel>
        <DatePicker locale="zh-CN" today={TODAY} />
        <FieldError />
      </Field>
      <Field disabled>
        <FieldLabel>Renewal</FieldLabel>
        <DatePicker today={TODAY} defaultValue={new Date(TODAY.getFullYear(), 0, 1)} />
      </Field>
    </div>
  ),
}

export const Open: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => (
    <Field style={{ width: 320 }}>
      <FieldLabel>Check-in</FieldLabel>
      <DatePicker today={TODAY} defaultValue={d(18)} defaultOpen />
    </Field>
  ),
}

export const RangeOpen: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => (
    <Field style={{ width: 320 }}>
      <FieldLabel>Trip</FieldLabel>
      <DatePicker
        mode="range"
        today={TODAY}
        min={TODAY}
        defaultValue={{ from: d(14), to: d(19) }}
        defaultOpen
      />
    </Field>
  ),
}

export const OpenCJK: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => (
    <Field style={{ width: 320 }}>
      <FieldLabel>入住日期</FieldLabel>
      <DatePicker locale="zh-CN" today={TODAY} defaultValue={d(9)} defaultOpen />
    </Field>
  ),
}

/** The iOS compact style, in a Settings-like row. */
export const Compact: Story = {
  render: () => (
    <div style={{ width: 402 }}>
      <List>
        <ListSection header="Event">
          <ListItem
            accessory={
              <DatePicker
                variant="compact"
                aria-label="Starts"
                today={TODAY}
                defaultValue={d(12)}
              />
            }
          >
            Starts
          </ListItem>
          <ListItem accessory={<DatePicker variant="compact" aria-label="Ends" today={TODAY} />}>
            Ends
          </ListItem>
          <ListItem
            accessory={
              <DatePicker
                variant="compact"
                locale="zh-CN"
                aria-label="提醒"
                today={TODAY}
                defaultValue={d(11)}
              />
            }
          >
            提醒
          </ListItem>
        </ListSection>
      </List>
    </div>
  ),
}

/** Tap the month title: the month and year wheels (keyboard: arrows, Enter back to the days). */
export const MonthYearPicker: Story = {
  render: () => (
    <Inline>
      <Calendar aria-label="Date" today={TODAY} defaultValue={d(18)} defaultView="months" />
    </Inline>
  ),
}

/** `withTime`: time wheels under the calendar; the value is `YYYY-MM-DDTHH:mm`. */
export const WithTimeOpen: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 560 } } },
  render: () => (
    <Field style={{ width: 320 }}>
      <FieldLabel>Meeting</FieldLabel>
      <DatePicker
        withTime
        minuteStep={5}
        today={TODAY}
        defaultValue="2026-12-18T09:30"
        name="meeting"
        defaultOpen
      />
    </Field>
  ),
}

/**
 * One instant, read in four zones. Pick a day or a time in any of them: the others follow, since
 * they all hold the same `Date`. Below, what `onValueChange` reports for the last pick.
 */
export const TimeZones: Story = {
  render: () => {
    const zones = [
      ['Asia/Shanghai', '上海 (UTC+8)'],
      ['Asia/Kolkata', '加尔各答 (UTC+5:30)'],
      ['America/New_York', '纽约 (UTC−5)'],
      ['Pacific/Kiritimati', '基里巴斯 (UTC+14)'],
    ] as const
    function Demo() {
      const [instant, setInstant] = useState<Date | null>(
        // Tomorrow, 18:00 UTC.
        () => new Date(Date.UTC(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + 1, 18)),
      )
      return (
        <div style={{ width: 380, display: 'grid', gap: 18 }}>
          {zones.map(([zone, label]) => (
            <Field key={zone}>
              <FieldLabel>{label}</FieldLabel>
              <DatePicker
                withTime
                timeZone={zone}
                today={TODAY}
                value={instant}
                onValueChange={setInstant}
              />
            </Field>
          ))}
          <p style={{ margin: 0, font: '13px/1.5 ui-monospace, monospace', color: 'currentColor' }}>
            {instant ? instant.toISOString() : '—'}
          </p>
        </div>
      )
    }
    return <Demo />
  },
}

/** The wheels and the calendar read the zone's clock: here 2026-12-11 07:00 in Auckland (UTC+13). */
export const TimeZoneOpen: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 560 } } },
  render: () => (
    <Field style={{ width: 320 }}>
      <FieldLabel>Auckland</FieldLabel>
      <DatePicker
        withTime
        timeZone="Pacific/Auckland"
        today="2026-12-11"
        defaultValue={new Date('2026-12-10T18:00:00Z')}
        defaultOpen
      />
    </Field>
  ),
}
