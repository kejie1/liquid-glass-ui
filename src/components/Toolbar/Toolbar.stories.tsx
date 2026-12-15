import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ComponentProps } from 'react'
import { Toolbar, ToolbarButton, ToolbarSeparator } from './Toolbar'

const meta = {
  title: 'Navigation/Toolbar',
  component: Toolbar,
  subcomponents: { ToolbarButton },
} satisfies Meta<typeof Toolbar>

export default meta
type Story = StoryObj<typeof meta>

/** Bold and Italic are toggles (`aria-pressed` follows the state); Share is a plain action. */
function FormatBar(props: ComponentProps<typeof Toolbar>) {
  const [bold, setBold] = useState(true)
  const [italic, setItalic] = useState(false)
  return (
    <Toolbar aria-label="Format" {...props}>
      <ToolbarButton aria-label="Bold" aria-pressed={bold} onClick={() => setBold(!bold)}>
        B
      </ToolbarButton>
      <ToolbarButton aria-label="Italic" aria-pressed={italic} onClick={() => setItalic(!italic)}>
        I
      </ToolbarButton>
      <ToolbarSeparator />
      <ToolbarButton aria-label="Share">↑</ToolbarButton>
    </Toolbar>
  )
}

export const Floating: Story = {
  render: (args) => <FormatBar {...args} />,
}
