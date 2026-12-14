import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './Badge'

const meta = {
  title: 'Controls/Badge',
  component: Badge,
  argTypes: {
    children: { control: 'text' },
    variant: {
      control: 'select',
      options: ['neutral', 'accent', 'success', 'warning', 'danger'],
    },
  },
  args: { children: 'New' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {}
export const Accent: Story = { args: { variant: 'accent', children: 'iOS' } }
export const Success: Story = { args: { variant: 'success', children: 'On' } }
export const Warning: Story = { args: { variant: 'warning', children: 'Wait' } }
export const Danger: Story = { args: { variant: 'danger', children: '3' } }

export const All: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      <Badge>Neutral</Badge>
      <Badge variant="accent">Accent</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="danger">3</Badge>
    </div>
  ),
}
