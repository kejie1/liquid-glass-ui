import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { toast, toastStore } from '../../lib/toast-store'
import { Toaster } from './Toast'

afterEach(() => act(() => toastStore.clear()))

describe('Toaster', () => {
  it('renders banners raised with toast() and dismisses them', async () => {
    render(<Toaster duration={Infinity} />)
    let id = ''
    act(() => {
      id = toast({ title: '已保存', description: 'Added to your trips.' })
      toast('Second')
    })
    expect(await screen.findByText('已保存')).toBeInTheDocument()
    expect(screen.getByText('Second')).toBeInTheDocument()
    act(() => toast.dismiss(id))
    await new Promise((resolve) => setTimeout(resolve, 450))
    expect(screen.queryByText('已保存')).not.toBeInTheDocument()
    expect(screen.getByText('Second')).toBeInTheDocument()
  })
})
