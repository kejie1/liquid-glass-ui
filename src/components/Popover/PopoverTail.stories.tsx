import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from './Popover'

const meta = {
  title: 'Overlays/Popover tail',
  component: Popover,
  subcomponents: { PopoverContent },
  argTypes: {
    children: { description: '内容。' },
    open: { description: '受控的打开状态，配合 `onOpenChange` 使用。' },
    defaultOpen: { description: '非受控时的初始打开状态。' },
    onOpenChange: { description: '打开状态变化时调用，参数是新的状态。' },
    modal: { description: '是否模态：打开时页面其余部分不可交互，默认 `false`。' },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          '带尾巴的 Popover：尾巴是玻璃轮廓的一部分，指向触发器。这里展示四个方向和对齐方式；`tail={false}` 可以去掉尾巴。',
      },
    },
  },
} satisfies Meta<typeof Popover>
export default meta
type Story = StoryObj<typeof meta>

const keep = (event: Event) => event.preventDefault()

function Held({
  side,
  align = 'center',
  label,
  width,
}: {
  side: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  label: string
  width?: number
}) {
  return (
    <Popover open modal={false}>
      <PopoverTrigger asChild>
        <Button size="sm">{label}</Button>
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        onFocusOutside={keep}
        onInteractOutside={keep}
        onOpenAutoFocus={keep}
        style={width ? { width } : undefined}
      >
        <PopoverTitle>
          {side} · {align}
        </PopoverTitle>
        <PopoverDescription>
          拖动滑块调整阅读时的文字大小。 Tail follows the trigger.
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  )
}

const stage = { position: 'relative', width: 900, height: 640 } as const

/** The tail on every side of the panel; each one is part of the same glass shape. */
export const Sides: Story = {
  render: () => (
    <div style={stage}>
      <div style={{ position: 'absolute', left: 420, top: 20 }}>
        <Held side="bottom" label="Bottom" />
      </div>
      <div style={{ position: 'absolute', left: 420, top: 560 }}>
        <Held side="top" label="Top" />
      </div>
      <div style={{ position: 'absolute', left: 20, top: 290 }}>
        <Held side="right" label="Right" />
      </div>
      <div style={{ position: 'absolute', left: 740, top: 290 }}>
        <Held side="left" label="Left" />
      </div>
    </div>
  ),
}

/** The tail shifts along the edge when the panel is aligned to the trigger's end or start. */
export const Shifted: Story = {
  render: () => (
    <div style={stage}>
      <div style={{ position: 'absolute', left: 60, top: 40 }}>
        <Held side="bottom" align="start" label="Start" />
      </div>
      <div style={{ position: 'absolute', left: 700, top: 40 }}>
        <Held side="bottom" align="end" label="End" />
      </div>
      <div style={{ position: 'absolute', left: 30, top: 360 }}>
        <Held side="bottom" align="center" label="Near edge" />
      </div>
    </div>
  ),
}

export const Single: Story = {
  render: () => (
    <div style={{ width: 420, height: 260, paddingTop: 20 }}>
      <Held side="bottom" align="start" label="文字大小" />
    </div>
  ),
}
