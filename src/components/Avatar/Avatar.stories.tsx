import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar } from './Avatar'

const meta = {
  title: 'Content/Avatar',
  component: Avatar,
  argTypes: {
    asChild: {
      description: '把行为合并到唯一的子元素上，而不是多渲染一层元素（Radix 的 `Slot`）。',
    },
  },
} satisfies Meta<typeof Avatar>
export default meta
type Story = StoryObj<typeof meta>

const photo =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7b267"/><stop offset="1" stop-color="#f25c54"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><circle cx="40" cy="31" r="14" fill="#fde2c4"/><path d="M14 80c3-17 13-25 26-25s23 8 26 25Z" fill="#3d5a80"/></svg>',
  )

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <Avatar size="sm" name="Jony Appleseed" />
      <Avatar size="md" name="Jony Appleseed" src={photo} />
      <Avatar size="lg" name="李雷" />
      <Avatar size="xl" name="韩梅梅" src={photo} />
      <Avatar size="lg" />
    </div>
  ),
}

export const Default: Story = { args: { name: 'Tim Cook', size: 'lg' } }
