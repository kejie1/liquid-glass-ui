import type { Meta, StoryObj } from '@storybook/react-vite'
import { Input } from './Input'

const meta = {
  title: 'Controls/Input',
  component: Input,
  argTypes: {
    placeholder: { control: 'text' },
    disabled: { control: 'boolean' },
    'aria-label': { control: 'text' },
    style: { control: 'object' },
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
