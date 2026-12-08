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
  ToastViewport,
} from './Toast'

const meta = { title: 'Overlays/Toast', component: Toast } satisfies Meta<typeof Toast>
export default meta
type Story = StoryObj<typeof meta>

export const Stack: Story = {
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
