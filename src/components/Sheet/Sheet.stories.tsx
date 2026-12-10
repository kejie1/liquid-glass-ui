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

const meta = { title: 'Overlays/Sheet', component: Sheet } satisfies Meta<typeof Sheet>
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
