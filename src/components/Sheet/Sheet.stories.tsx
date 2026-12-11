import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import { Slider } from '../Slider'
import { Switch } from '../Switch'
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './Sheet'

const meta = {
  title: 'Overlays/Sheet',
  parameters: {
    docs: {
      description: {
        component:
          '从底部（或侧边）升起的玻璃面板，基于 Radix Dialog：顶部有抓手，可以向下拖动关闭。用 `SheetTrigger`、`SheetContent`、`SheetTitle`、`SheetBody` 等组合。',
      },
    },
  },
  component: Sheet,
  subcomponents: { SheetContent },
  argTypes: {
    children: { description: '内容。' },
    open: { description: '受控的打开状态，配合 `onOpenChange` 使用。' },
    defaultOpen: { description: '非受控时的初始打开状态。' },
    onOpenChange: { description: '打开状态变化时调用，参数是新的状态。' },
    modal: { description: '是否模态：打开时页面其余部分不可交互，焦点被困在里面。' },
  },
} satisfies Meta<typeof Sheet>
export default meta
type Story = StoryObj<typeof meta>

function Filters({
  open,
  cjk = false,
  side,
}: {
  open?: boolean
  cjk?: boolean
  side?: 'bottom' | 'right'
}) {
  return (
    <Sheet defaultOpen={open}>
      <SheetTrigger asChild>
        <Button>{cjk ? '筛选' : 'Filters'}</Button>
      </SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>{cjk ? '筛选步道' : 'Filter Trails'}</SheetTitle>
          <SheetDescription>
            {side === 'right'
              ? 'Press Esc or tap outside to close.'
              : cjk
                ? '向下拖动把手即可关闭。'
                : 'Drag the grabber down to dismiss.'}
          </SheetDescription>
        </SheetHeader>
        <SheetBody>
          <div className="lg-sheet-demo-row">
            <span>{cjk ? '最长距离' : 'Max distance'}</span>
            <Slider
              aria-label={cjk ? '最长距离' : 'Max distance'}
              defaultValue={[60]}
              style={{ width: 180, flex: 'none' }}
            />
          </div>
          <div className="lg-sheet-demo-row">
            <span>{cjk ? '允许携带宠物' : 'Dog friendly'}</span>
            <Switch aria-label={cjk ? '允许携带宠物' : 'Dog friendly'} defaultChecked />
          </div>
        </SheetBody>
        <SheetFooter>
          <SheetClose asChild>
            <Button variant="plain">{cjk ? '重置' : 'Reset'}</Button>
          </SheetClose>
          <SheetClose asChild>
            <Button variant="prominent">{cjk ? '显示 24 条结果' : 'Show 24 Trails'}</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export const Closed: Story = { render: () => <Filters /> }
export const Open: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Filters open />,
}
export const OpenCJK: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Filters open cjk />,
}
export const Drawer: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Filters open side="right" />,
}

const trails = Array.from({ length: 24 }, (_, i) => `Trail ${i + 1}`)

/** A scrolling body: scroll the list, then pull down from its top (or drag the header) to
 * dismiss. On touch, drag the grabber or the header. */
export const DragToDismiss: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 560 } } },
  render: () => (
    <Sheet defaultOpen>
      <SheetTrigger asChild>
        <Button>Trails</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Nearby Trails</SheetTitle>
          <SheetDescription>Drag down past a quarter of the height, or flick.</SheetDescription>
        </SheetHeader>
        <SheetBody style={{ maxHeight: 300 }} tabIndex={0} aria-label="Trails">
          {trails.map((name) => (
            <div key={name} className="lg-sheet-demo-row">
              <span>{name}</span>
            </div>
          ))}
        </SheetBody>
      </SheetContent>
    </Sheet>
  ),
}

/** `dismissible={false}`: no drag, Escape or click outside; only the button closes it. */
export const NotDismissible: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => (
    <Sheet defaultOpen>
      <SheetTrigger asChild>
        <Button>Terms</Button>
      </SheetTrigger>
      <SheetContent dismissible={false} grabber={false}>
        <SheetHeader>
          <SheetTitle>Accept the Terms</SheetTitle>
          <SheetDescription>This sheet stays until you choose.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose asChild>
            <Button variant="prominent">Accept</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
}
