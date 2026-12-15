import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import {
  Dialog,
  DialogAction,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './Dialog'

const meta = {
  title: 'Overlays/Dialog',
  component: Dialog,
  subcomponents: { DialogAction, DialogContent },
  argTypes: {
    children: { control: false },
    open: { control: false },
    defaultOpen: { control: false },
    onOpenChange: { control: false },
  },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

/** An alert waits for an answer: a click outside does not close it; its actions and `Esc` do. */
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

/** A larger content panel: it also closes on a click outside. */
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
          <DialogClose asChild>
            <Button variant="plain">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="prominent">Save</Button>
          </DialogClose>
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
          <DialogClose asChild>
            <Button variant="plain">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="prominent">Save</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
}
