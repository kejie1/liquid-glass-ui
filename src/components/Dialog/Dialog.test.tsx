import { render, screen } from '@testing-library/react'
import { useState } from 'react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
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

describe('Dialog', () => {
  it('opens and closes from the keyboard', async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Waypoint?</DialogTitle>
            <DialogDescription>This can’t be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogAction>Cancel</DialogAction>
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes when Cancel (DialogAction) is clicked', async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Delete Waypoint?</DialogTitle>
          <DialogDescription>This can’t be undone.</DialogDescription>
          <DialogFooter>
            <DialogAction>Cancel</DialogAction>
            <DialogAction tone="destructive">Delete</DialogAction>
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes a controlled dialog when Cancel is clicked', async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <Button onClick={() => setOpen(true)}>Open</Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
              <DialogTitle>Delete Waypoint?</DialogTitle>
              <DialogDescription>This can’t be undone.</DialogDescription>
              <DialogFooter>
                <DialogAction>Cancel</DialogAction>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )
    }
    render(<Controlled />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes a sheet dialog from a Button wrapped in DialogClose asChild', async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent appearance="sheet">
          <DialogTitle>Edit trip</DialogTitle>
          <DialogDescription>Changes stay on this device.</DialogDescription>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="plain">Cancel</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  function Outside({ appearance }: { appearance: 'alert' | 'sheet' }) {
    return (
      <Dialog defaultOpen>
        <DialogContent appearance={appearance}>
          <DialogTitle>Delete Waypoint?</DialogTitle>
          <DialogDescription>This can’t be undone.</DialogDescription>
          <DialogFooter>
            <DialogAction>Cancel</DialogAction>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  it('keeps an alert open on a click outside, and closes it on Escape', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    render(<Outside appearance="alert" />)
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    // Radix starts listening for outside presses one tick after it opens.
    await new Promise((resolve) => setTimeout(resolve, 50))
    await user.click(document.querySelector('.lg-overlay')!)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes a sheet on a click outside', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    render(<Outside appearance="sheet" />)
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    // Radix starts listening for outside presses one tick after it opens.
    await new Promise((resolve) => setTimeout(resolve, 50))
    await user.click(document.querySelector('.lg-overlay')!)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('stays open when a toast over it is pressed', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    render(<Outside appearance="sheet" />)
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    await new Promise((resolve) => setTimeout(resolve, 50))
    const toast = document.createElement('ol')
    toast.className = 'lg-toast-viewport'
    toast.innerHTML = '<li><button>Undo</button></li>'
    document.body.appendChild(toast)
    await user.click(toast.querySelector('button')!)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    toast.remove()
  })
})
