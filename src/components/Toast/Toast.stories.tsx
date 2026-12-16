import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { BellIcon, HeartIcon } from '../../stories/icons'
import { Button } from '../Button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../Dialog'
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

function ToastOverDialog() {
  return (
    <>
      <Dialog defaultOpen>
        <DialogContent appearance="sheet">
          <DialogHeader>
            <DialogTitle>Edit trip</DialogTitle>
            <DialogDescription>A toast raised here lands above this dialog.</DialogDescription>
          </DialogHeader>
          <div style={{ padding: '0 24px 8px' }}>
            <Button
              onClick={() =>
                toast({
                  title: 'Trip saved',
                  description: 'Half Dome is in your trips.',
                  icon: <HeartIcon />,
                  action: { label: 'Undo', altText: 'Undo saving' },
                })
              }
            >
              Show toast
            </Button>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="prominent">Done</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Toaster duration={Infinity} />
    </>
  )
}

/** A toast raised while a dialog is open sits above it, and its buttons still work. */
export const OverDialog: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <ToastOverDialog />,
}
