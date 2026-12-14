import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './Tooltip'

const meta = {
  title: 'Overlays/Tooltip',
  component: Tooltip,
  subcomponents: { TooltipContent, TooltipProvider },
  argTypes: {
    children: { control: false },
    open: { control: false },
    defaultOpen: { control: false },
    onOpenChange: { control: false },
    delayDuration: { control: 'number' },
    disableHoverableContent: { control: false },
  },
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

export const Hint: Story = {
  render: (args) => (
    <Tooltip {...args}>
      <TooltipTrigger asChild>
        <Button>Hold</Button>
      </TooltipTrigger>
      <TooltipContent>Save this place</TooltipContent>
    </Tooltip>
  ),
}

export const Open: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => (
    <Tooltip defaultOpen>
      <TooltipTrigger asChild>
        <Button>Hold</Button>
      </TooltipTrigger>
      <TooltipContent>Save this place</TooltipContent>
    </Tooltip>
  ),
}
