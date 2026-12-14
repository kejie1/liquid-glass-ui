import type { Meta, StoryObj } from '@storybook/react-vite'
import { Textarea } from './Textarea'

const meta = {
  title: 'Controls/Textarea',
  component: Textarea,
  argTypes: {
    placeholder: { control: 'text' },
    'aria-label': { control: 'text' },
    style: { control: 'object' },
  },
  args: { placeholder: 'Notes', 'aria-label': 'Notes', style: { maxWidth: 420 } },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}
export const Filled: Story = { args: { defaultValue: 'Meet at the valley overlook.' } }
export const Invalid: Story = { args: { invalid: true, defaultValue: 'Too short' } }
export const Disabled: Story = { args: { disabled: true, defaultValue: 'Read only notes' } }
