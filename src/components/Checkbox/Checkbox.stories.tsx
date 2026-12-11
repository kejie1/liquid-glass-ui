import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox } from './Checkbox'

const meta = {
  title: 'Controls/Checkbox',
  parameters: {
    docs: {
      description: {
        component:
          'iOS 风格的复选框，基于 Radix Checkbox。支持未选、选中和半选（`checked="indeterminate"`）；传 `label` 时文字与复选框关联，点击文字也能切换。',
      },
    },
  },
  component: Checkbox,
  argTypes: {
    checked: {
      description: '受控的选中状态：`true`、`false` 或 `"indeterminate"`（半选）。',
      control: false,
    },
    defaultChecked: { description: '非受控时的初始选中状态。', control: false },
    required: { description: '必填：用于表单校验。' },
    onCheckedChange: { description: '选中状态变化时调用，参数是新状态。' },
    asChild: {
      description: '把行为合并到唯一的子元素上，而不是多渲染一层元素（Radix 的 `Slot`）。',
    },
  },
  args: { label: 'Include trail notes' },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Unchecked: Story = {}
export const Checked: Story = { args: { defaultChecked: true } }
export const Disabled: Story = { args: { disabled: true } }
