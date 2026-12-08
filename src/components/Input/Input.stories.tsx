import type { Meta, StoryObj } from '@storybook/react-vite'
import { Input } from './Input'

const meta = {
  title: 'Controls/Input',
  component: Input,
  args: { placeholder: 'Search', 'aria-label': 'Search', style: { maxWidth: 320 } },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}
export const Filled: Story = { args: { defaultValue: 'Yosemite' } }
export const Invalid: Story = { args: { invalid: true, defaultValue: 'bad@' } }
export const Disabled: Story = { args: { disabled: true, defaultValue: 'Locked' } }
