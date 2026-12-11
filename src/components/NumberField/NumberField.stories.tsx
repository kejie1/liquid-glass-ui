import type { Meta, StoryObj } from '@storybook/react-vite'
import { NumberField } from './NumberField'

const meta = {
  title: 'Controls/NumberField',
  component: NumberField,
  argTypes: {
    value: { control: 'number' },
    'aria-label': { description: '无障碍名称；没有可见文字时必须提供。' },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 240 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NumberField>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { 'aria-label': 'Quantity', defaultValue: 3, min: 0, max: 99 },
}
export const Empty: Story = { args: { 'aria-label': '金额', placeholder: '输入金额', min: 0 } }
export const Decimal: Story = {
  args: { 'aria-label': 'Weight', defaultValue: 1.5, step: 0.5, min: 0 },
}
export const AtMaximum: Story = { args: { 'aria-label': 'Seats', defaultValue: 4, min: 1, max: 4 } }
export const Disabled: Story = { args: { 'aria-label': 'Locked', defaultValue: 8, disabled: true } }
