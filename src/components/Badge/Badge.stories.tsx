import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './Badge'

const meta = {
  title: 'Controls/Badge',
  component: Badge,
  parameters: {
    docs: {
      description: { component: '小号胶囊徽标，用来显示状态或数量；颜色语义跟随主题色与系统色。' },
    },
  },
  argTypes: {
    variant: {
      description:
        '语义：`neutral` 中性（默认）、`accent` 主题色、`success` 成功、`warning` 警告、`danger` 危险。',
      control: 'select',
      options: ['neutral', 'accent', 'success', 'warning', 'danger'],
    },
    children: { description: '徽章内容，通常是一两个词或一个数字。' },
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
