import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'

const meta = {
  title: 'Controls/Button',
  component: Button,
  argTypes: {
    disabled: { control: 'boolean' },
    children: { control: 'text' },
    variant: {
      control: 'select',
      options: ['glass', 'prominent', 'tinted', 'plain', 'destructive'],
    },
    size: {
      control: 'select',
      options: ['mini', 'sm', 'md', 'lg', 'xl', 'icon', 'icon-sm', 'icon-lg'],
    },
  },
  args: { children: 'Continue' },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Glass: Story = {}
export const Prominent: Story = { args: { variant: 'prominent' } }
export const Tinted: Story = { args: { variant: 'tinted', children: 'Tinted' } }
export const Plain: Story = { args: { variant: 'plain', children: 'Plain' } }
export const Destructive: Story = { args: { variant: 'destructive', children: 'Delete' } }
export const Loading: Story = { args: { variant: 'prominent', loading: true } }
export const Disabled: Story = { args: { disabled: true } }

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
      <Button variant="prominent">Continue</Button>
      <Button>Not Now</Button>
      <Button variant="tinted">Tinted</Button>
      <Button variant="plain">Plain</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="prominent" loading>
        Saving
      </Button>
      <Button disabled>Disabled</Button>
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
      <Button size="mini">Mini</Button>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
      <Button size="xl" variant="prominent">
        Extra Large
      </Button>
      <Button size="icon" aria-label="Add">
        +
      </Button>
    </div>
  ),
}
