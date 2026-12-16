import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { toast, toastStore } from '../../lib/toast-store'
import { ThemeProvider } from '../../theme'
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

  // Inline, the viewport sat in whatever stacking context its parent made (a z-index, a
  // transform, an isolated stage...) and a dialog's scrim covered it.
  it('puts the viewport under <body>, outside the tree around the Toaster', async () => {
    render(
      <div data-testid="app" style={{ position: 'relative', zIndex: 1 }}>
        <Toaster duration={Infinity} />
      </div>,
    )
    act(() => {
      toast('Hello')
    })
    await screen.findByText('Hello')
    const viewport = document.querySelector('.lg-toast-viewport')!
    // Radix wraps the viewport in a region (with the focus proxies); that goes under <body>.
    expect(viewport.closest('[role="region"]')!.parentElement).toBe(document.body)
    expect(screen.getByTestId('app')).not.toContainElement(viewport as HTMLElement)
  })

  it('puts it in the ThemeProvider overlay host, so it keeps the scope', async () => {
    render(
      <ThemeProvider theme="dark" accent="purple">
        <Toaster duration={Infinity} />
      </ThemeProvider>,
    )
    act(() => {
      toast('Hello')
    })
    await screen.findByText('Hello')
    const host = document.querySelector('.lg-theme-host')!
    expect(host).toContainElement(document.querySelector('.lg-toast-viewport') as HTMLElement)
    expect(host).toHaveAttribute('data-theme', 'dark')
  })
})
