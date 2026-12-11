import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Field, FieldDescription, FieldError, FieldLabel } from '../Field'
import {
  MultiSelect,
  SelectMultiple,
  type MultiSelectItem,
  type MultiSelectProps,
} from './MultiSelect'

const fruit: MultiSelectItem[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'pear', label: 'Pear' },
  { value: 'plum', label: 'Plum' },
  { value: 'peach', label: 'Peach' },
  { value: 'mango', label: 'Mango' },
  { value: 'kiwi', label: 'Kiwi', disabled: true },
  { value: 'fig', label: 'Fig' },
]

const cjk: MultiSelectItem[] = [
  { value: 'jiuz', label: '九寨沟' },
  { value: 'zhang', label: '张家界' },
  { value: 'huang', label: '黄山' },
  { value: 'lijiang', label: '丽江古城' },
  { value: 'dun', label: '敦煌莫高窟', disabled: true },
  { value: 'guilin', label: '桂林山水' },
]

const grouped: MultiSelectItem[] = [
  {
    label: 'Fruit',
    options: [
      { value: 'apple', label: 'Apple' },
      { value: 'pear', label: 'Pear' },
      { value: 'plum', label: 'Plum' },
    ],
  },
  {
    label: 'Vegetables',
    options: [
      { value: 'kale', label: 'Kale' },
      { value: 'leek', label: 'Leek' },
      { value: 'okra', label: 'Okra', disabled: true },
    ],
  },
  {
    label: '水果 Fruit (CJK)',
    options: [
      { value: 'lychee', label: '荔枝' },
      { value: 'longan', label: '龙眼' },
    ],
  },
]

function Demo(props: Partial<MultiSelectProps>) {
  return (
    <MultiSelect aria-label="Fruit" options={fruit} defaultValue={['apple', 'pear']} {...props} />
  )
}

const meta = {
  title: 'Forms/MultiSelect',
  component: Demo,
  subcomponents: { MultiSelect, SelectMultiple },
  argTypes: {
    placeholder: { control: 'text' },
    emptyText: { control: 'text' },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 340, minHeight: 420 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Demo>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Empty: Story = { args: { defaultValue: [], placeholder: 'Choose fruit' } }
/** More selected than fit: two chips, then "+N". The field keeps its single-line height. */
export const ChipsOverflow: Story = {
  args: { defaultValue: ['apple', 'pear', 'plum', 'peach', 'mango'] },
}
export const Wrapping: Story = {
  args: { wrap: true, defaultValue: ['apple', 'pear', 'plum', 'peach', 'mango', 'fig'] },
}
export const Open: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  args: { defaultOpen: true },
}
export const Searchable: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  args: { searchable: true, defaultOpen: true },
}
export const SelectAll: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  args: { selectAll: true, defaultOpen: true, defaultValue: ['apple', 'pear'] },
}
export const MaxLimit: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  args: { max: 2, defaultOpen: true, defaultValue: ['apple', 'pear'] },
}
export const Grouped: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  args: { options: grouped, defaultOpen: true, defaultValue: ['pear', 'leek', '荔枝'] },
}
export const CJK: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  args: {
    'aria-label': '景点',
    options: cjk,
    defaultValue: ['jiuz', 'zhang', 'huang'],
    searchable: true,
    selectAll: true,
    defaultOpen: true,
    placeholder: '选择景点',
    searchPlaceholder: '搜索',
    selectAllLabel: '全选',
    clearLabel: '清除全部',
    emptyText: '无结果',
    removeLabel: (label: string) => `移除 ${label}`,
  },
}
export const Disabled: Story = { args: { disabled: true } }

function InField() {
  const [value, setValue] = useState<string[]>([])
  return (
    <Field name="topics" invalid required error="Choose at least one topic.">
      <FieldLabel>Topics</FieldLabel>
      <MultiSelect
        options={fruit}
        value={value}
        onValueChange={setValue}
        placeholder="Choose topics"
      />
      <FieldDescription>Used to tailor your digest.</FieldDescription>
      <FieldError />
    </Field>
  )
}
export const InFieldWithError: Story = { render: () => <InField /> }
