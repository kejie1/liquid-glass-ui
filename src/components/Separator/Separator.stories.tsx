import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card'
import { Separator } from './Separator'

const meta = {
  title: 'Content/Separator',
  component: Separator,
  argTypes: {
    asChild: {
      description: '把行为合并到唯一的子元素上，而不是多渲染一层元素（Radix 的 `Slot`）。',
    },
  },
} satisfies Meta<typeof Separator>
export default meta
type Story = StoryObj<typeof meta>

export const InCard: Story = {
  render: () => (
    <Card style={{ width: 340, padding: '16px 20px', display: 'grid', gap: 14, fontSize: 17 }}>
      <span>Mist Trail</span>
      <Separator />
      <span>四英里步道 Four Mile Trail</span>
      <Separator />
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 22 }}>
        <span>3.2 km</span>
        <Separator orientation="vertical" />
        <span>2 h</span>
        <Separator orientation="vertical" />
        <span>中等难度</span>
      </div>
    </Card>
  ),
}
