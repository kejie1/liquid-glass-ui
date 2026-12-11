import type { Meta, StoryObj } from '@storybook/react-vite'
import { HeartIcon } from '../../stories/icons'
import { Toggle } from './Toggle'

const meta = {
  title: 'Controls/Toggle',
  component: Toggle,
  argTypes: {
    asChild: {
      description: '把行为合并到唯一的子元素上，而不是多渲染一层元素（Radix 的 `Slot`）。',
    },
  },
} satisfies Meta<typeof Toggle>
export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <Toggle>Off</Toggle>
      <Toggle defaultPressed>On</Toggle>
      <Toggle defaultPressed>已收藏</Toggle>
      <Toggle size="icon" aria-label="Favorite" defaultPressed>
        <HeartIcon />
      </Toggle>
      <Toggle size="icon" aria-label="Favorite">
        <HeartIcon />
      </Toggle>
      <Toggle size="sm">小号</Toggle>
      <Toggle disabled>Disabled</Toggle>
    </div>
  ),
}
