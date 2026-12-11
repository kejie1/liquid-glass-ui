import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import {
  Dialog,
  DialogAction,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './Dialog'

const meta = {
  title: 'Overlays/Dialog',
  parameters: {
    docs: {
      description: {
        component:
          '模态对话框，基于 Radix Dialog。默认是居中的 iOS 警示框（`appearance="alert"`），`appearance="sheet"` 是较大的内容面板。用 `DialogTrigger`、`DialogContent`、`DialogTitle`、`DialogDescription`、`DialogFooter` 和 `DialogAction` 组合。',
      },
    },
  },
  component: Dialog,
  subcomponents: { DialogAction, DialogContent },
  argTypes: {
    children: { description: '内容。', control: false },
    open: { description: '受控的打开状态，配合 `onOpenChange` 使用。', control: false },
    defaultOpen: { description: '非受控时的初始打开状态。', control: false },
    onOpenChange: { description: '打开状态变化时调用，参数是新的状态。', control: false },
    modal: { description: '是否模态，默认 `true`。设为 `false` 时背后的页面仍可操作。' },
  },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

export const Alert: Story = {
  render: (args) => (
    <Dialog {...args}>
      <DialogTrigger asChild>
        <Button variant="destructive">Delete Waypoint</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Waypoint?</DialogTitle>
          <DialogDescription>This can’t be undone.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogAction>Cancel</DialogAction>
          <DialogAction tone="destructive">Delete</DialogAction>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
}

export const Sheet: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="prominent">Edit trip</Button>
      </DialogTrigger>
      <DialogContent appearance="sheet">
        <DialogHeader>
          <DialogTitle>Edit trip</DialogTitle>
          <DialogDescription>Changes stay on this device.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="plain">Cancel</Button>
          <Button variant="prominent">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
}

export const AlertOpen: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => (
    <Dialog defaultOpen>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Waypoint?</DialogTitle>
          <DialogDescription>This can’t be undone.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogAction>Cancel</DialogAction>
          <DialogAction tone="destructive">Delete</DialogAction>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
}

export const SheetOpen: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => (
    <Dialog defaultOpen>
      <DialogContent appearance="sheet">
        <DialogHeader>
          <DialogTitle>Edit trip</DialogTitle>
          <DialogDescription>Changes stay on this device.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="plain">Cancel</Button>
          <Button variant="prominent">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
}
