import type { Meta, StoryObj } from '@storybook/react-vite'
import { BellGlyph, GearGlyph, MoonGlyph, WifiGlyph } from '../../stories/icons'
import { Button } from '../Button'
import { List, ListItem, ListSection } from '../List'
import { Switch } from '../Switch'
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from './Drawer'

const meta = {
  title: 'Overlays/Drawer',
  parameters: {
    docs: {
      description: {
        component:
          '从屏幕左侧或右侧滑出的玻璃面板，适合导航和检查器。它是 `Sheet` 的侧边形式（多了左侧和宽度 `size`）；底部抽屉请用 `Sheet`。',
      },
    },
  },
  component: Drawer,
  subcomponents: { DrawerContent },
  argTypes: {
    children: { description: '内容。' },
    open: { description: '受控的打开状态，配合 `onOpenChange` 使用。' },
    defaultOpen: { description: '非受控时的初始打开状态。' },
    onOpenChange: { description: '打开状态变化时调用，参数是新的状态。' },
    modal: { description: '是否模态：打开时页面其余部分不可交互，焦点被困在里面。' },
  },
} satisfies Meta<typeof Drawer>
export default meta
type Story = StoryObj<typeof meta>

const noop = () => {}

function Sidebar({ open, cjk = false }: { open?: boolean; cjk?: boolean }) {
  return (
    <Drawer defaultOpen={open}>
      <DrawerTrigger asChild>
        <Button>{cjk ? '菜单' : 'Menu'}</Button>
      </DrawerTrigger>
      <DrawerContent side="left" size={320}>
        <DrawerHeader>
          <DrawerTitle>{cjk ? '设置' : 'Settings'}</DrawerTitle>
          <DrawerDescription>
            {cjk ? '按 Esc 或点击外部关闭。' : 'Press Esc or tap outside to close.'}
          </DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <List>
            <ListSection>
              <ListItem icon={<WifiGlyph />} detail="Home-5G" accessory="chevron" onClick={noop}>
                {cjk ? '无线局域网' : 'Wi-Fi'}
              </ListItem>
              <ListItem icon={<BellGlyph />} iconColor="#ff3b30" accessory="chevron" onClick={noop}>
                {cjk ? '通知' : 'Notifications'}
              </ListItem>
              <ListItem icon={<MoonGlyph />} iconColor="#5856d6" accessory="chevron" onClick={noop}>
                {cjk ? '专注模式' : 'Focus'}
              </ListItem>
              <ListItem icon={<GearGlyph />} iconColor="#8e8e93" accessory="chevron" onClick={noop}>
                {cjk ? '通用' : 'General'}
              </ListItem>
            </ListSection>
          </List>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  )
}

function Inspector({ open }: { open?: boolean }) {
  return (
    <Drawer defaultOpen={open}>
      <DrawerTrigger asChild>
        <Button>Inspector</Button>
      </DrawerTrigger>
      <DrawerContent side="right" size={360}>
        <DrawerHeader>
          <DrawerTitle>Photo Info</DrawerTitle>
          <DrawerDescription>Yosemite Valley · 12 Dec 2026</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <List>
            <ListSection>
              <ListItem detail="iPhone 17 Pro">Camera</ListItem>
              <ListItem detail="24 mm · f/1.78">Lens</ListItem>
              <ListItem accessory={<Switch aria-label="Show location" defaultChecked />}>
                Show location
              </ListItem>
            </ListSection>
          </List>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="prominent">Done</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

export const Closed: Story = { render: () => <Sidebar /> }
export const Left: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Sidebar open />,
}
export const Right: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Inspector open />,
}
export const LeftCJK: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Sidebar open cjk />,
}
