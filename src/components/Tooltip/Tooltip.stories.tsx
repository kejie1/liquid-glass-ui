import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './Tooltip'

const meta = {
  title: 'Overlays/Tooltip',
  parameters: {
    docs: {
      description: {
        component:
          '提示气泡：悬停或聚焦时出现的简短说明，基于 Radix Tooltip。用 `TooltipProvider` 包住应用（设置延迟），再用 `Tooltip`、`TooltipTrigger` 和 `TooltipContent` 组合。',
      },
    },
  },
  component: Tooltip,
  subcomponents: { TooltipContent, TooltipProvider },
  argTypes: {
    children: { description: '内容。', control: false },
    open: { description: '受控的打开状态，配合 `onOpenChange` 使用。', control: false },
    defaultOpen: { description: '非受控时的初始打开状态。', control: false },
    onOpenChange: { description: '打开状态变化时调用，参数是新的状态。', control: false },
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
