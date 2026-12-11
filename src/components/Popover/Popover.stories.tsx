import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import { Slider } from '../Slider'
import {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from './Popover'

const meta = {
  title: 'Overlays/Popover',
  parameters: {
    docs: {
      description: {
        component:
          '锚定在触发器上的玻璃浮层，基于 Radix Popover，可以放任意内容（说明、滑块、表单）。默认带一个指向触发器的小尾巴，用 `tail={false}` 关掉。',
      },
    },
  },
  component: Popover,
  subcomponents: { PopoverAnchor, PopoverContent },
  argTypes: {
    children: { description: '内容。' },
    open: { description: '受控的打开状态，配合 `onOpenChange` 使用。' },
    defaultOpen: { description: '非受控时的初始打开状态。' },
    onOpenChange: { description: '打开状态变化时调用，参数是新的状态。' },
    modal: { description: '是否模态：打开时页面其余部分不可交互，默认 `false`。' },
  },
} satisfies Meta<typeof Popover>
export default meta
type Story = StoryObj<typeof meta>

function Demo({ open, cjk = false }: { open?: boolean; cjk?: boolean }) {
  return (
    <Popover defaultOpen={open}>
      <PopoverTrigger asChild>
        <Button>{cjk ? '显示设置' : 'Display'}</Button>
      </PopoverTrigger>
      <PopoverContent align="start">
        <PopoverTitle>{cjk ? '文字大小' : 'Text Size'}</PopoverTitle>
        <PopoverDescription>
          {cjk ? '拖动滑块调整阅读时的文字大小。' : 'Drag to choose a comfortable reading size.'}
        </PopoverDescription>
        <Slider
          aria-label={cjk ? '文字大小' : 'Text size'}
          defaultValue={[50]}
          style={{ width: '100%' }}
        />
        <div className="lg-popover-actions">
          <PopoverClose asChild>
            <Button variant="plain" size="sm">
              {cjk ? '完成' : 'Done'}
            </Button>
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export const Closed: Story = { render: () => <Demo /> }
export const Open: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Demo open />,
}
export const OpenCJK: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Demo open cjk />,
}
