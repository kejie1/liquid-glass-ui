import type { Meta, StoryObj } from '@storybook/react-vite'
import { Toolbar, ToolbarButton, ToolbarSeparator } from './Toolbar'

const meta = {
  title: 'Navigation/Toolbar',
  component: Toolbar,
  subcomponents: { ToolbarButton },
} satisfies Meta<typeof Toolbar>

export default meta
type Story = StoryObj<typeof meta>

export const Floating: Story = {
  render: (args) => (
    <Toolbar aria-label="Format" {...args}>
      <ToolbarButton aria-label="Bold">B</ToolbarButton>
      <ToolbarButton aria-label="Italic">I</ToolbarButton>
      <ToolbarSeparator />
      <ToolbarButton aria-label="Share" aria-pressed="true">
        ↑
      </ToolbarButton>
    </Toolbar>
  ),
}
