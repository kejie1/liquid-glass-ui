import type { Meta, StoryObj } from '@storybook/react-vite'
import { RadioGroup, RadioGroupItem } from './RadioGroup'

const meta = {
  title: 'Controls/RadioGroup',
  component: RadioGroup,
  subcomponents: { RadioGroupItem },
  argTypes: {
    name: { control: false },
    form: { control: false },
    required: { control: false },
    dir: { control: false },
    loop: { control: false },
    defaultValue: { control: false },
    value: { control: false },
    onValueChange: { control: false },
    asChild: {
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
