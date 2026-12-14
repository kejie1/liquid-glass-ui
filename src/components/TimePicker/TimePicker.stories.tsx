import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '../Field'
import { List, ListItem, ListSection } from '../List'
import { TimePicker } from './TimePicker'

const meta = {
  title: 'Forms/TimePicker',
  component: TimePicker,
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
