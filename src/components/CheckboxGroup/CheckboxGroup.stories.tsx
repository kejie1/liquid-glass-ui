import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card'
import { CheckboxGroup, CheckboxGroupItem, CheckboxGroupParent } from './CheckboxGroup'

const meta = {
  title: 'Controls/CheckboxGroup',
  component: CheckboxGroup,
  subcomponents: { CheckboxGroupItem, CheckboxGroupParent },
} satisfies Meta
export default meta
type Story = StoryObj

export const WithParent: Story = {
  render: () => (
    <Card style={{ width: 320, padding: 20 }}>
      <CheckboxGroup aria-label="通知" allValues={['mail', 'push', 'sms']} defaultValue={['push']}>
        <CheckboxGroupParent label="全部通知 All" />
        <CheckboxGroupItem value="mail" label="邮件 Email" />
        <CheckboxGroupItem value="push" label="推送 Push" />
        <CheckboxGroupItem value="sms" label="短信 SMS" />
      </CheckboxGroup>
    </Card>
  ),
}

export const Plain: Story = {
  render: () => (
    <CheckboxGroup aria-label="Amenities" defaultValue={['wifi']}>
      <CheckboxGroupItem value="wifi" label="Wi-Fi" />
      <CheckboxGroupItem value="parking" label="Parking" />
      <CheckboxGroupItem value="pets" label="Pets (unavailable)" disabled />
    </CheckboxGroup>
  ),
}
