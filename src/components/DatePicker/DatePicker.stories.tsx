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
  parameters: {
    docs: {
      description: {
        component:
          '日期选择器：触发按钮加日历弹层。`mode="single"` 选一天，`mode="range"` 选一个区间；支持表单提交（`name`）、本地化与 `Field` 集成。',
      },
    },
  },
  argTypes: {
    mode: { description: '`single` 单日（默认）或 `range` 区间。' },
    value: { description: '受控的值。' },
    defaultValue: { description: '非受控的初始值。' },
    onValueChange: { description: '选择改变时调用。' },
    placeholder: { description: '未选择时触发按钮上的文字。' },
    closeOnSelect: { description: '选好后关闭弹层，默认 true。' },
    name: { description: '表单字段名，提交 `YYYY-MM-DD`。' },
    side: { description: '弹层相对触发器的方向。' },
    align: { description: '弹层的对齐方式。' },
  },
} satisfies Meta<typeof DatePicker>
export default meta
type Story = StoryObj<typeof meta>

// A fixed "today" keeps the stories (and their screenshots) the same every day.
const TODAY = new Date(2026, 11, 9)
const d = (day: number, month = 11) => new Date(2026, month, day)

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
        <DatePicker today={TODAY} defaultValue={d(1, 0)} />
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
