import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { BellIcon, HeartIcon } from '../../stories/icons'
import { Button } from '../Button'
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  Toaster,
  ToastViewport,
} from './Toast'
import { toast } from '../../lib/toast-store'

const meta = {
  title: 'Overlays/Toast',
  component: Toast,
  subcomponents: { ToastAction, ToastProvider, Toaster, ToastViewport },
  argTypes: {
    type: {
      description:
        '`foreground` 会立即打断读屏软件的朗读（用于重要消息）；`background`（默认）等当前朗读结束后再读。',
    },
    onEscapeKeyDown: { description: '按下 `Esc` 时调用。' },
    onPause: { description: '计时器暂停时调用（悬停或聚焦在通知上）。' },
    onResume: { description: '计时器恢复时调用。' },
    onSwipeStart: { description: '开始滑动时调用。' },
    onSwipeMove: { description: '滑动过程中调用。' },
    onSwipeCancel: { description: '滑动距离不够、被取消时调用。' },
    onSwipeEnd: { description: '滑动超过阈值、通知被关闭时调用。' },
    asChild: {
      description: '把行为合并到唯一的子元素上，而不是多渲染一层元素（Radix 的 `Slot`）。',
    },
    open: { description: '受控的打开状态，配合 `onOpenChange` 使用。' },
    defaultOpen: { description: '非受控时的初始打开状态。' },
    onOpenChange: { description: '打开状态变化时调用，参数是新的状态。' },
  },
} satisfies Meta<typeof Toast>
export default meta
type Story = StoryObj<typeof meta>

export const Stack: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => (
    <ToastProvider duration={Infinity}>
      <Toast defaultOpen icon={<HeartIcon />}>
        <ToastTitle>Saved to Favorites</ToastTitle>
        <ToastDescription>Half Dome is in your trips.</ToastDescription>
        <ToastAction altText="Undo saving">Undo</ToastAction>
      </Toast>
      <Toast defaultOpen icon={<BellIcon />}>
        <ToastTitle>提醒已设置</ToastTitle>
        <ToastDescription>日出前 30 分钟通知你出发。</ToastDescription>
        <ToastClose />
      </Toast>
      <Toast defaultOpen>
        <ToastTitle>Offline maps downloaded</ToastTitle>
      </Toast>
      <ToastViewport />
    </ToastProvider>
  ),
}

function Trigger() {
  const [count, setCount] = useState(0)
  return (
    <ToastProvider duration={3500}>
      <Button variant="prominent" onClick={() => setCount((n) => n + 1)}>
        Show toast
      </Button>
      {Array.from({ length: count }, (_, index) => (
        <Toast key={index} defaultOpen icon={<BellIcon />}>
          <ToastTitle>Notification {index + 1}</ToastTitle>
          <ToastDescription>Swipe up to dismiss.</ToastDescription>
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  )
}

export const Interactive: Story = { render: () => <Trigger /> }

function ToasterDemo() {
  return (
    <>
      <div style={{ display: 'flex', gap: 10, marginTop: 220 }}>
        <Button
          variant="prominent"
          onClick={() =>
            toast({
              title: '已添加到收藏',
              description: '黄山已加入你的行程。',
              icon: <HeartIcon />,
              action: { label: '撤销', altText: 'Undo saving' },
            })
          }
        >
          toast()
        </Button>
        <Button onClick={() => toast('Offline maps downloaded')}>Plain</Button>
        <Button onClick={() => toast.dismiss()}>Dismiss all</Button>
      </div>
      <Toaster />
    </>
  )
}

/** `toast()` from anywhere, rendered by one `<Toaster />`. */
export const Imperative: Story = { render: () => <ToasterDemo /> }
