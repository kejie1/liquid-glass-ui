import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Drawer, DrawerContent, DrawerTitle } from '../Drawer'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from './Sheet'

const pointer = { pointerId: 1, isPrimary: true, button: 0 }
const SIZE = 400

function sized(dialog: HTMLElement) {
  Object.defineProperty(dialog, 'offsetHeight', { configurable: true, value: SIZE })
  Object.defineProperty(dialog, 'offsetWidth', { configurable: true, value: SIZE })
  return dialog
}

/** Press at (x, y), move by (dx, dy) in steps, optionally rest, then lift. */
async function dragBy(
  el: Element,
  dx: number,
  dy: number,
  { rest = 0, lift = true, steps = 5 }: { rest?: number; lift?: boolean; steps?: number } = {},
) {
  const x = 200
  const y = 300
  fireEvent.pointerDown(el, { ...pointer, clientX: x, clientY: y })
  for (let i = 1; i <= steps; i++)
    fireEvent.pointerMove(el, {
      ...pointer,
      clientX: x + (dx * i) / steps,
      clientY: y + (dy * i) / steps,
    })
  if (rest) await new Promise((r) => setTimeout(r, rest))
  if (lift) fireEvent.pointerUp(el, { ...pointer, clientX: x + dx, clientY: y + dy })
}

function BottomSheet(props: { draggable?: boolean; dismissible?: boolean }) {
  return (
    <Sheet defaultOpen>
      <SheetContent {...props}>
        <SheetTitle>Filters</SheetTitle>
        <SheetDescription>Narrow the list.</SheetDescription>
        <button type="button">Apply</button>
      </SheetContent>
    </Sheet>
  )
}

async function openDialog(name: string) {
  return sized(await screen.findByRole('dialog', { name }))
}

describe('Sheet drag to dismiss', () => {
  it('follows a downward drag and dismisses past the distance threshold', async () => {
    render(<BottomSheet />)
    const dialog = await openDialog('Filters')
    const grabber = dialog.querySelector('.lg-sheet-grabber')!
    await dragBy(grabber, 0, 200, { lift: false })
    expect(dialog.style.transform).toBe('translateY(200px)')
    expect(dialog).toHaveAttribute('data-dragging')
    fireEvent.pointerUp(grabber, { ...pointer, clientX: 200, clientY: 500 })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('springs back from a short, slow drag', async () => {
    render(<BottomSheet />)
    const dialog = await openDialog('Filters')
    await dragBy(dialog, 0, 60, { rest: 120 })
    expect(dialog.style.transform).toBe('')
    expect(dialog).not.toHaveAttribute('data-dragging')
    await new Promise((r) => setTimeout(r, 350))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('dismisses on a quick flick even when short', async () => {
    render(<BottomSheet />)
    const dialog = await openDialog('Filters')
    await dragBy(dialog, 0, 40, { steps: 4 })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('rubber-bands when pulled the wrong way', async () => {
    render(<BottomSheet />)
    const dialog = await openDialog('Filters')
    await dragBy(dialog, 0, -120, { lift: false })
    const y = Number(/translateY\((-?[\d.]+)px/.exec(dialog.style.transform)?.[1])
    expect(y).toBeLessThan(0)
    expect(y).toBeGreaterThan(-60)
    fireEvent.pointerUp(dialog, pointer)
    expect(dialog.style.transform).toBe('')
  })

  it('leaves presses on controls and sideways moves alone', async () => {
    render(<BottomSheet />)
    const dialog = await openDialog('Filters')
    await dragBy(screen.getByRole('button', { name: 'Apply' }), 0, 200, { lift: false })
    expect(dialog.style.transform).toBe('')
    fireEvent.pointerUp(dialog, pointer)
    await dragBy(dialog, 200, 20, { lift: false })
    expect(dialog.style.transform).toBe('')
    fireEvent.pointerUp(dialog, pointer)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('draggable={false} turns dragging off but keeps Escape', async () => {
    const user = userEvent.setup()
    render(<BottomSheet draggable={false} />)
    const dialog = await openDialog('Filters')
    expect(dialog).not.toHaveAttribute('data-draggable')
    await dragBy(dialog, 0, 300)
    expect(dialog.style.transform).toBe('')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('dismissible={false} ignores drags, Escape and clicks outside', async () => {
    const user = userEvent.setup()
    render(<BottomSheet dismissible={false} />)
    const dialog = await openDialog('Filters')
    await dragBy(dialog, 0, 300)
    await user.keyboard('{Escape}')
    fireEvent.pointerDown(document.body)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(dialog.style.transform).toBe('')
  })
})

describe('Drawer drag to dismiss', () => {
  function SideDrawer({ side }: { side: 'left' | 'right' }) {
    return (
      <Drawer defaultOpen>
        <DrawerContent side={side} aria-describedby={undefined}>
          <DrawerTitle>Menu</DrawerTitle>
        </DrawerContent>
      </Drawer>
    )
  }

  it('dismisses a right drawer dragged right', async () => {
    render(<SideDrawer side="right" />)
    const dialog = await openDialog('Menu')
    await dragBy(dialog, 220, 0, { lift: false })
    expect(dialog.style.transform).toBe('translateX(220px)')
    fireEvent.pointerUp(dialog, pointer)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('dismisses a left drawer dragged left, and resists a drag right', async () => {
    render(<SideDrawer side="left" />)
    const dialog = await openDialog('Menu')
    await dragBy(dialog, 120, 0, { lift: false })
    const x = Number(/translateX\((-?[\d.]+)px/.exec(dialog.style.transform)?.[1])
    expect(x).toBeGreaterThan(0)
    expect(x).toBeLessThan(60)
    fireEvent.pointerUp(dialog, pointer)
    expect(dialog.style.transform).toBe('')
    await dragBy(dialog, -220, 0, { lift: false })
    expect(dialog.style.transform).toBe('translateX(-220px)')
    fireEvent.pointerUp(dialog, pointer)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('ignores vertical drags on a side drawer', async () => {
    render(<SideDrawer side="right" />)
    const dialog = await openDialog('Menu')
    await dragBy(dialog, 10, 250)
    expect(dialog.style.transform).toBe('')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
