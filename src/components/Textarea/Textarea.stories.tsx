import type { Meta, StoryObj } from '@storybook/react-vite'
import { Textarea } from './Textarea'

const meta = {
  title: 'Controls/Textarea',
  parameters: {
    docs: {
      description: {
        component:
          '多行文本输入，外观和 `Input` 一致。`invalid` 显示红色描边并设置 `aria-invalid`；放进 `Field` 可以得到标签、说明和错误信息。',
      },
    },
  },
  component: Textarea,
  argTypes: {
    placeholder: { description: '没有值时显示的占位文字。' },
    'aria-label': { description: '无障碍名称；没有可见文字时必须提供。' },
    style: { description: '内联样式。' },
  },
  args: { placeholder: 'Notes', 'aria-label': 'Notes', style: { maxWidth: 420 } },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}
export const Filled: Story = { args: { defaultValue: 'Meet at the valley overlook.' } }
export const Invalid: Story = { args: { invalid: true, defaultValue: 'Too short' } }
export const Disabled: Story = { args: { disabled: true, defaultValue: 'Read only notes' } }
