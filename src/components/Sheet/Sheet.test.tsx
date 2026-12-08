import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from './Sheet'

describe('Sheet', () => {
  it('opens as a named dialog and closes on Escape', async () => {
    const user = userEvent.setup()
    render(
      <Sheet>
        <SheetTrigger>Filters</SheetTrigger>
        <SheetContent>
          <SheetTitle>筛选</SheetTitle>
          <SheetDescription>Narrow the trail list.</SheetDescription>
        </SheetContent>
      </Sheet>,
    )
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    const dialog = await screen.findByRole('dialog', { name: '筛选' })
    expect(dialog).toHaveAttribute('data-side', 'bottom')
    expect(dialog.querySelector('.lg-sheet-grabber')).not.toBeNull()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
