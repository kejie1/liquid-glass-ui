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
  component: FruitSelect,
  subcomponents: { Select, SelectContent, SelectItem, SelectValue },
  argTypes: {
    children: { control: false },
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
