import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ComponentProps } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './Select'

function FruitSelect(props: ComponentProps<typeof Select>) {
  return (
    <Select defaultValue="apple" {...props}>
      <SelectTrigger aria-label="Fruit">
        <SelectValue placeholder="Choose" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="pear">Pear</SelectItem>
        <SelectItem value="plum">Plum</SelectItem>
      </SelectContent>
    </Select>
  )
}

const meta = {
  title: 'Controls/Select',
  parameters: {
    docs: {
      description: {
        component:
          '下拉选择，基于 Radix Select。触发器是玻璃胶囊，展开后是玻璃菜单，选中项前有对勾。用 `Select`、`SelectTrigger`、`SelectValue`、`SelectContent`、`SelectItem` 等组合；需要搜索或多选时用 `Combobox`、`MultiSelect`。',
      },
    },
  },
  component: FruitSelect,
  subcomponents: { Select, SelectContent, SelectItem, SelectValue },
  argTypes: {
    open: { description: '受控的打开状态，配合 `onOpenChange` 使用。' },
    defaultOpen: { description: '非受控时的初始打开状态。' },
    onOpenChange: { description: '打开状态变化时调用，参数是新的状态。' },
    dir: { description: '文字方向：`ltr` 或 `rtl`；不写就继承页面。' },
    name: { description: '表单字段名；设置后值会随原生表单一起提交。' },
    autoComplete: { description: '传给原生表单的自动填充提示。' },
    disabled: { description: '禁用。' },
    required: { description: '必填：用于表单校验。' },
    form: { description: '关联的 `<form>` 的 id，用于控件在表单之外时。' },
    value: { description: '受控的选中值。' },
    defaultValue: { description: '非受控时的初始选中值。' },
    onValueChange: { description: '选中项变化时调用。' },
    children: { description: '`SelectTrigger`、`SelectContent` 等子组件。', control: false },
  },
} satisfies Meta<typeof FruitSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Closed: Story = {}
export const Disabled: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  args: { disabled: true },
}

/** Menu held open so the selected row, check column and corners can be inspected. */
export const Open: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => (
    <Select defaultValue="pear" defaultOpen>
      <SelectTrigger aria-label="Fruit">
        <SelectValue placeholder="Choose" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="pear">Pear</SelectItem>
        <SelectItem value="plum">Plum</SelectItem>
      </SelectContent>
    </Select>
  ),
}
