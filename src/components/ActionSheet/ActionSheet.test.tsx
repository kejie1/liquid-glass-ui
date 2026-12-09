import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  ActionSheet,
  ActionSheetAction,
  ActionSheetContent,
  ActionSheetTrigger,
} from './ActionSheet'

describe('ActionSheet', () => {
  it('runs an action and closes', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(
      <ActionSheet>
        <ActionSheetTrigger>Manage</ActionSheetTrigger>
        <ActionSheetContent title="删除这张照片？" message="此操作无法撤销。" cancelLabel="取消">
          <ActionSheetAction tone="destructive" onClick={onDelete}>
            删除照片
          </ActionSheetAction>
        </ActionSheetContent>
      </ActionSheet>,
    )
    await user.click(screen.getByRole('button', { name: 'Manage' }))
    const dialog = screen.getByRole('dialog', { name: '删除这张照片？' })
    expect(dialog).toHaveAccessibleDescription('此操作无法撤销。')
    await user.click(screen.getByRole('button', { name: '删除照片' }))
    expect(onDelete).toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('names an untitled sheet and closes on Cancel', async () => {
    const user = userEvent.setup()
    render(
      <ActionSheet defaultOpen>
        <ActionSheetContent>
          <ActionSheetAction>Share</ActionSheetAction>
        </ActionSheetContent>
      </ActionSheet>,
    )
    expect(screen.getByRole('dialog', { name: 'Actions' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
  it('anchors to its trigger as a popover, with no Cancel button', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    const { container } = render(
      <ActionSheet presentation="popover">
        <ActionSheetTrigger>管理</ActionSheetTrigger>
        <ActionSheetContent title="删除这张照片？" message="此操作无法撤销。">
          <ActionSheetAction tone="destructive" onClick={onDelete}>
            删除照片
          </ActionSheetAction>
        </ActionSheetContent>
      </ActionSheet>,
    )
    await user.click(screen.getByRole('button', { name: '管理' }))
    const dialog = screen.getByRole('dialog', { name: '删除这张照片？' })
    expect(dialog).toHaveClass('lg-actionsheet-popover')
    expect(dialog).toHaveAccessibleDescription('此操作无法撤销。')
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()
    expect(container.ownerDocument.querySelector('.lg-popover-arrow')).not.toBeNull()
    await user.click(screen.getByRole('button', { name: '删除照片' }))
    expect(onDelete).toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes the popover with Escape', async () => {
    const user = userEvent.setup()
    render(
      <ActionSheet presentation="popover" defaultOpen>
        <ActionSheetTrigger>Manage</ActionSheetTrigger>
        <ActionSheetContent arrow={false}>
          <ActionSheetAction>Share</ActionSheetAction>
        </ActionSheetContent>
      </ActionSheet>,
    )
    expect(screen.getByRole('dialog', { name: 'Actions' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
