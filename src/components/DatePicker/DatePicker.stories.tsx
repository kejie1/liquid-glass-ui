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
        component: [
          '日期选择器：触发按钮加日历弹层。`mode="single"` 选一天，`mode="range"` 选一个区间；支持表单提交（`name`）、本地化与 `Field` 集成。',
          '',
          '### 时区（`timeZone`）',
          '',
          '传入 IANA 时区名（如 `"Asia/Shanghai"`、`"America/New_York"`），选择器就按那个时区的挂钟时间工作；不传则使用浏览器所在时区，行为和以前完全一致。无效的名字会退回本地时区，并在控制台提示一次。',
          '',
          '- **今天、`min`、`max`、`today`、已选的值、触发按钮上的文字、时间滚轮和表单值**，都按该时区计算。`Calendar` 也支持 `timeZone`。',
          '- **`Date` 是一个确切的时刻（instant）。** 传入的 `Date` 按该时区读出日期和时间；`onValueChange` 返回的也是 `Date`：所选日期加滚轮上的时间（没有 `withTime` 时是当天 0 点），在该时区读出来的那个时刻。',
          '- **字符串按挂钟时间读：** `YYYY-MM-DD`、`YYYY-MM-DDTHH:mm` 是该时区的日期与时间；带偏移的字符串（`2026-12-18T09:30:00+08:00`、`…Z`）是确切的时刻，不受 `timeZone` 影响。服务端组件向客户端传值时用字符串最稳妥。',
          '- **`onValueChange(value, details)`：** 第二个参数 `details` 是同一个值的字符串形式：`details.value` 为 `YYYY-MM-DD`（`withTime` 时为 `YYYY-MM-DDTHH:mm`，该时区的挂钟时间），`details.iso` 带该时区的 UTC 偏移，如 `2026-12-18T09:30:00+08:00`，`details.timeZone` 是读取所用的时区。只用第一个参数的旧代码不受影响。',
          '- **夏令时规则：** 某个挂钟时间被夏令时跳过（如纽约 2026-03-08 的 02:30）时，向后顺延一个空档，变成 03:30 EDT；某个时间出现两次（如纽约 2026-11-01 的 01:30）时，取第一次（夏令时）。这和 `new Date(y, m, d, h, min)` 以及 Temporal 的 `"compatible"` 一致。选择日期时保留的时间也遵循这一规则。',
          '- **`min` / `max` 按日比较**（该时区的日历日），不比较具体时间。`isDateDisabled` 收到的 `Date` 是那一天的本地零点：用 `getDay()`、`getDate()` 读它，不管 `timeZone` 是什么。',
          '- **表单值**（`name`）提交该时区的挂钟时间：`YYYY-MM-DD` 或 `YYYY-MM-DDTHH:mm`，需要时区的话由服务端自己知道（或另加一个字段）。',
          '- **服务端渲染：** 传了 `timeZone` 后，触发按钮上的文字和服务器所在时区、浏览器所在时区都无关，不会出现 hydration 不一致。“今天”只有浏览器知道，要在服务端渲染高亮的话传 `today`（字符串即可）。',
          '',
          '只想选一天、不涉及时区时，用字符串 `YYYY-MM-DD` 最简单，不需要 `timeZone`。',
        ].join('\n'),
      },
    },
  },
  argTypes: {
    mode: {
      description:
        '`single` 选一天（默认；配合 `withTime` 还能选时间），`range` 选一个区间，值变成 `{ from, to }`。',
    },
    value: {
      description:
        '受控的值（`null` 为未选）。`Date`（确切的时刻）或字符串：`YYYY-MM-DD`，`withTime` 时 `YYYY-MM-DDTHH:mm`（都按 `timeZone` 的挂钟时间读），带偏移的字符串（`…Z`、`…+08:00`）是确切时刻。服务端组件传值用字符串。区间模式是 `{ from, to }`，只选了起点时 `to` 为 `null`。',
    },
    defaultValue: { description: '非受控的初始值，写法同 `value`。' },
    onValueChange: {
      description:
        '选择改变时调用：`(value, details)`。单日模式 `value` 是 `Date | null`：所选日期加滚轮上的时间（没有 `withTime` 时是当天 0 点），按 `timeZone` 的时钟（含夏令时规则）换算成的时刻；清空时为 `null`。`details.value` 是挂钟字符串 `YYYY-MM-DD`（`withTime` 时 `YYYY-MM-DDTHH:mm`），`details.iso` 带该时区偏移（如 `2026-12-18T09:30:00+08:00`），`details.timeZone` 是所用时区。区间模式 `value` 是 `{ from, to }`（第一次点击后 `to` 为 `null`），`details.value` / `details.iso` 各有 `from`、`to`。',
    },
    timeZone: {
      description:
        'IANA 时区名，如 `Asia/Shanghai`、`America/New_York`。今天、`min` / `max` / `today`、值、触发按钮文字、时间滚轮和表单值都按这个时区算；不传为浏览器所在时区，无效的名字也退回本地时区（控制台提示一次）。夏令时：被跳过的挂钟时间顺延一个空档（纽约 2026-03-08 02:30 → 03:30 EDT），出现两次的取第一次（夏令时），与 `new Date(y, m, d, h, min)` 和 Temporal 的 `"compatible"` 一致。传了它，服务端和浏览器渲染的文字相同，不会 hydration 不一致。',
    },
    min: {
      description:
        '最早可选的一天：`Date`（按 `timeZone` 读出日期）或 `YYYY-MM-DD`。按日历日比较，不比较时间，`min` 当天整天可选；之前的日期禁用，年月滚轮也停在这里。',
    },
    max: { description: '最晚可选的一天，读法和比较方式同 `min`。' },
    placeholder: {
      description:
        '未选择时触发按钮上的文字。默认 “Select date” / “Select dates”，`zh` 语言为 “选择日期” / “选择日期范围”。',
    },
    formatOptions: {
      description:
        '触发按钮上日期的格式（`Intl.DateTimeFormat` 选项，按 `locale` 与 `timeZone`；区间用 `formatRange`）。默认 `{ dateStyle: "medium" }`，`withTime` 时加 `timeStyle: "short"`。',
    },
    closeOnSelect: {
      description: '选好一天（区间选好两端）后关闭弹层。默认 true，`withTime` 时默认 false。',
    },
    name: {
      description:
        '表单字段名，通过隐藏输入提交该时区的挂钟时间：`YYYY-MM-DD`（`withTime` 时 `YYYY-MM-DDTHH:mm`），未选为空。区间提交两个字段：`name`（起点）和 `name-end`（终点）。时区本身不提交。',
    },
    today: {
      description:
        '当作“今天”高亮的日期（`Date` 或 `YYYY-MM-DD`）。默认是该时区真实的今天，只有浏览器知道；要在服务端渲染高亮或固定截图时传它。',
    },
    side: { description: '弹层相对触发器的方向，空间不够时自动翻转。' },
    align: { description: '弹层与触发器的对齐方式。' },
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
      const [instant, setInstant] = useState<Date | null>(new Date('2026-12-10T18:00:00Z'))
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
