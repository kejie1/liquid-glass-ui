import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from './Toast'

describe('Toast', () => {
  it('shows a banner and dismisses it', async () => {
    const user = userEvent.setup()
    render(
      <ToastProvider duration={Infinity}>
        <Toast defaultOpen>
          <ToastTitle>已保存</ToastTitle>
          <ToastDescription>Added to your trips.</ToastDescription>
          <ToastAction altText="Undo the save">Undo</ToastAction>
          <ToastClose />
        </Toast>
        <ToastViewport />
      </ToastProvider>,
    )
    expect(await screen.findByText('已保存')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByText('已保存')).not.toBeInTheDocument()
  })
})
