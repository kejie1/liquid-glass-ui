import type { Meta, StoryObj } from '@storybook/react-vite'
import { Switch } from './Switch'

const meta = {
  title: 'Controls/Switch',
  component: Switch,
  parameters: {
    docs: {
      description: {
        component:
          'iOS 开关，滑块是一个会在按下时放大的透明镜头。基于 Radix Switch，支持受控与非受控、表单提交和键盘操作。',
      },
    },
  },
  argTypes: {
    label: { description: '开关右侧的文字，会与开关关联成同一个可点击区域。' },
    checked: { description: '受控状态。' },
    defaultChecked: { description: '非受控的初始状态。' },
    onCheckedChange: { description: '状态改变时调用，参数是新的布尔值。' },
    disabled: { description: '禁用。' },
    required: { description: '必填：用于表单校验。' },
    asChild: {
      description: '把行为合并到唯一的子元素上，而不是多渲染一层元素（Radix 的 `Slot`）。',
    },
  },
  args: { label: 'Cellular' },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = {}
export const On: Story = { args: { defaultChecked: true } }
export const Disabled: Story = { args: { disabled: true, defaultChecked: true } }
