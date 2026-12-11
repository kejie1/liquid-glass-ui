import type { Meta, StoryObj } from '@storybook/react-vite'
import { RadioGroup, RadioGroupItem } from './RadioGroup'

const meta = {
  title: 'Controls/RadioGroup',
  parameters: {
    docs: {
      description: {
        component:
          '单选组，基于 Radix Radio Group。圆形的单选按钮用 `RadioGroupItem` 组合；传 `label` 时文字与选项关联，方向键在选项之间移动并选中。',
      },
    },
  },
  component: RadioGroup,
  subcomponents: { RadioGroupItem },
  argTypes: {
    name: { description: '表单字段名；设置后值会随原生表单一起提交。', control: false },
    form: { description: '关联的 `<form>` 的 id，用于控件在表单之外时。', control: false },
    required: { description: '必填：用于表单校验。', control: false },
    disabled: { description: '禁用。' },
    dir: { description: '文字方向：`ltr` 或 `rtl`；不写就继承页面。', control: false },
    orientation: { description: '方向：`horizontal` 或 `vertical`。' },
    loop: { description: '方向键走到末尾时是否回到开头。', control: false },
    defaultValue: { description: '非受控时的初始选中值。', control: false },
    value: { description: '受控的选中值。', control: false },
    onValueChange: { description: '选中项变化时调用。', control: false },
    asChild: {
      description: '把行为合并到唯一的子元素上，而不是多渲染一层元素（Radix 的 `Slot`）。',
      control: false,
    },
  },
} satisfies Meta<typeof RadioGroup>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <RadioGroup aria-label="Route" defaultValue="drive" {...args}>
      <RadioGroupItem value="drive" label="Drive" />
      <RadioGroupItem value="transit" label="Transit" />
      <RadioGroupItem value="walk" label="Walk" />
      <RadioGroupItem value="cycle" label="Cycle (unavailable)" disabled />
    </RadioGroup>
  ),
}

export const CJK: Story = {
  render: () => (
    <RadioGroup aria-label="出行方式" defaultValue="transit">
      <RadioGroupItem value="drive" label="驾车" />
      <RadioGroupItem value="transit" label="公共交通 Transit" />
      <RadioGroupItem value="walk" label="步行" />
    </RadioGroup>
  ),
}

export const Horizontal: Story = {
  render: () => (
    <RadioGroup aria-label="Size" defaultValue="m" orientation="horizontal">
      <RadioGroupItem value="s" label="小 S" />
      <RadioGroupItem value="m" label="中 M" />
      <RadioGroupItem value="l" label="大 L" />
    </RadioGroup>
  ),
}
