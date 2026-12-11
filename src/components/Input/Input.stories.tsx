import type { Meta, StoryObj } from '@storybook/react-vite'
import { Input } from './Input'

const meta = {
  title: 'Controls/Input',
  component: Input,
  parameters: {
    docs: {
      description: {
        component:
          '单行文本框，包在玻璃面板里。放进 `Field` 后会自动接上标签、说明和错误提示；单独使用时请提供 `aria-label`。',
      },
    },
  },
  argTypes: {
    invalid: {
      description:
        '错误状态：显示红色描边并设置 `aria-invalid`。放在 `Field invalid` 里时自动继承。',
    },
    placeholder: { description: '占位文字。它不能代替标签。' },
    disabled: { description: '禁用。' },
    'aria-label': { description: '无障碍名称；没有可见文字时必须提供。' },
    style: { description: '内联样式。' },
  },
  args: { placeholder: 'Search', 'aria-label': 'Search', style: { maxWidth: 320 } },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}
export const Filled: Story = { args: { defaultValue: 'Yosemite' } }
export const Invalid: Story = { args: { invalid: true, defaultValue: 'bad@' } }
export const Disabled: Story = { args: { disabled: true, defaultValue: 'Locked' } }

/** Typed inputs keep the glass look: no native spinners, search chrome or Safari insets. */
export const Types: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 12, maxWidth: 320 }}>
      <Input {...args} type="number" aria-label="Guests" placeholder="Guests" defaultValue={2} />
      <Input
        {...args}
        type="search"
        aria-label="Search"
        placeholder="Search"
        defaultValue="Half Dome"
      />
      <Input {...args} type="date" aria-label="Date" defaultValue="2026-12-09" />
      <Input {...args} type="time" aria-label="Time" defaultValue="09:30" />
      <Input {...args} type="email" aria-label="Email" placeholder="you@example.com" />
    </div>
  ),
}
