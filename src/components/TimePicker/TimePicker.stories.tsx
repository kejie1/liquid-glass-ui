import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '../Field'
import { List, ListItem, ListSection } from '../List'
import { TimePicker } from './TimePicker'

const meta = {
  title: 'Forms/TimePicker',
  component: TimePicker,
  parameters: {
    docs: {
      description: {
        component:
          '时间选择器：iOS 滚轮（时、分，12 小时制时还有上午/下午）。按 `locale` 自动选 12/24 小时制，`hourCycle` 可覆盖，`minuteStep` 设分钟步长；值是 `HH:mm` 字符串。`variant` 为 `field`（玻璃胶囊）、`compact`（iOS 灰色小按钮）或 `inline`（直接显示滚轮）。',
      },
    },
  },
  argTypes: {
    value: {
      description:
        '受控的值（`null` 为未选）：`HH:mm`（24 小时制），如 `"09:41"`，和 `<input type="time">` 一样。只是挂钟时间，不带日期和时区，所以可以直接从服务端传，也不涉及夏令时。',
    },
    defaultValue: { description: '非受控的初始值，`HH:mm`。' },
    onValueChange: {
      description:
        '滚轮每次转动时调用，参数是新的 `HH:mm`（总是 24 小时制，不管 `hourCycle` 怎么显示），分钟是 `minuteStep` 的倍数。',
    },
    locale: {
      description:
        '语言（BCP 47），决定按钮文字、默认的 12/24 小时制、上午/下午的名称和内置文字（`zh` 为中文）。',
    },
    hourCycle: { description: '12（带上午/下午）或 24 小时制，默认跟随 `locale`。' },
    minuteStep: {
      description: '分钟步长（1–30），如 5 或 15，默认 1。不在步长上的值显示为它下面的一档。',
    },
    placeholderTime: { description: '未选择时滚轮停在的时间（`HH:mm`），默认 `"09:00"`。' },
    variant: {
      description:
        '`field`：和 Select 一样的玻璃药丸（默认）；`compact`：iOS 紧凑的灰色时间按钮；`inline`：直接显示滚轮，没有弹层。',
    },
    name: { description: '表单字段名，通过隐藏输入提交 `HH:mm`，未选为空。' },
  },
} satisfies Meta<typeof TimePicker>
export default meta
type Story = StoryObj<typeof meta>

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="lg-standard"
      style={{ padding: 16, width: 'max-content', display: 'flex', gap: 24 }}
    >
      {children}
    </div>
  )
}

/** The wheels inline: 12-hour (en-US, with AM/PM) and 24-hour (de-DE, 5-minute steps). */
export const Inline: Story = {
  render: () => (
    <Panel>
      <TimePicker variant="inline" defaultValue="09:41" aria-label="Alarm" />
      <TimePicker
        variant="inline"
        locale="de-DE"
        defaultValue="18:30"
        minuteStep={5}
        aria-label="Wecker"
      />
    </Panel>
  ),
}

export const Open: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 420 } } },
  render: () => {
    function Demo() {
      const [time, setTime] = useState<string | null>('14:05')
      return (
        <Field style={{ width: 260 }}>
          <FieldLabel>Pick-up</FieldLabel>
          <TimePicker value={time} onValueChange={setTime} minuteStep={5} defaultOpen />
          <FieldDescription>Value: {time ?? '—'}</FieldDescription>
        </Field>
      )
    }
    return <Demo />
  },
}

/** The iOS compact style in a Settings-like row; zh-CN reads 上午/下午 before the hour. */
export const Compact: Story = {
  render: () => (
    <div style={{ width: 402 }}>
      <List>
        <ListSection header="Alarm">
          <ListItem
            accessory={<TimePicker variant="compact" aria-label="Wake up" defaultValue="07:15" />}
          >
            Wake up
          </ListItem>
          <ListItem
            accessory={
              <TimePicker
                variant="compact"
                locale="zh-CN"
                hourCycle={12}
                aria-label="提醒"
                defaultValue="21:00"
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
