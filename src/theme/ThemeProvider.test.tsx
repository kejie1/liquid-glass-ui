import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Popover, PopoverContent, PopoverTrigger } from '../components/Popover'
import { ThemeProvider, useTheme, usePortalContainer } from './ThemeProvider'

function Probe() {
  const { accent, theme } = useTheme()
  return (
    <output data-testid="probe">
      {accent ?? 'none'}/{theme ?? 'inherit'}
    </output>
  )
}

function Host() {
  return <span data-testid="host">{usePortalContainer() ? 'portal' : 'body'}</span>
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ThemeProvider', () => {
  it('scopes a preset with data-accent and no inline style', () => {
    render(
      <ThemeProvider accent="purple" data-testid="scope">
        <Probe />
      </ThemeProvider>,
    )
    const scope = screen.getByTestId('scope')
    expect(scope).toHaveAttribute('data-accent', 'purple')
    expect(scope.style.getPropertyValue('--lg-accent')).toBe('')
    expect(scope).toHaveClass('lg-theme')
    expect(screen.getByTestId('probe')).toHaveTextContent('purple/inherit')
  })

  it('sets a custom colour as a custom property', () => {
    render(<ThemeProvider accent="#ff4d00" data-testid="scope" />)
    const scope = screen.getByTestId('scope')
    expect(scope).toHaveAttribute('data-accent', 'custom')
    expect(scope.style.getPropertyValue('--lg-accent')).toBe('#ff4d00')
    expect(scope.style.getPropertyValue('--lg-accent-dark')).toBe('initial')
  })

  it('takes an explicit dark variant and ink for a custom colour', () => {
    render(<ThemeProvider accent="#ff4d00" accentDark="#ff7a3d" accentOn="#000" data-testid="s" />)
    const scope = screen.getByTestId('s')
    expect(scope.style.getPropertyValue('--lg-accent-dark')).toBe('#ff7a3d')
    expect(scope.style.getPropertyValue('--lg-accent-on')).toBe('#000')
  })

  it('sets the appearance, and lets nested scopes override', () => {
    render(
      <ThemeProvider accent="pink" theme="dark" data-testid="outer">
        <Probe />
        <ThemeProvider accent="green" theme="light" data-testid="inner">
          <Probe />
        </ThemeProvider>
        <ThemeProvider data-testid="plain">
          <Probe />
        </ThemeProvider>
      </ThemeProvider>,
    )
    expect(screen.getByTestId('outer')).toHaveAttribute('data-theme', 'dark')
    expect(screen.getByTestId('outer')).toHaveClass('dark')
    expect(screen.getByTestId('inner')).toHaveAttribute('data-theme', 'light')
    expect(screen.getByTestId('inner')).not.toHaveClass('dark')
    const probes = screen.getAllByTestId('probe').map((p) => p.textContent)
    expect(probes).toEqual(['pink/dark', 'green/light', 'pink/dark'])
    // A scope that sets nothing sets no attribute: it inherits through the cascade.
    expect(screen.getByTestId('plain')).not.toHaveAttribute('data-accent')
    expect(screen.getByTestId('plain')).not.toHaveAttribute('data-theme')
  })

  it('follows the system appearance for theme="system"', () => {
    let dark = true
    const listeners = new Set<() => void>()
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: dark && query.includes('dark'),
      media: query,
      addEventListener: (_: string, fn: () => void) => listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
    }))
    render(<ThemeProvider theme="system" data-testid="scope" />)
    expect(screen.getByTestId('scope')).toHaveAttribute('data-theme', 'dark')
    act(() => {
      dark = false
      listeners.forEach((fn) => fn())
    })
    expect(screen.getByTestId('scope')).toHaveAttribute('data-theme', 'light')
  })

  it('lets switches follow the accent when asked', () => {
    render(<ThemeProvider tintSwitch data-testid="scope" />)
    expect(screen.getByTestId('scope')).toHaveAttribute('data-lg-tint-switch')
  })

  it('gives overlays a host carrying the same scope, and removes it on unmount', () => {
    const { unmount } = render(
      <ThemeProvider accent="orange" theme="dark" tintSwitch>
        <Host />
      </ThemeProvider>,
    )
    expect(screen.getByTestId('host')).toHaveTextContent('portal')
    const host = document.body.querySelector('.lg-theme-host')!
    expect(host).toHaveAttribute('data-accent', 'orange')
    expect(host).toHaveAttribute('data-theme', 'dark')
    expect(host).toHaveClass('dark')
    expect(host).toHaveAttribute('data-lg-tint-switch')
    unmount()
    expect(document.body.querySelector('.lg-theme-host')).toBeNull()
  })

  it('a nested scope that sets only the appearance still carries the parent accent', () => {
    render(
      <ThemeProvider accent="#ff4d00">
        <ThemeProvider theme="dark" />
      </ThemeProvider>,
    )
    const hosts = [...document.body.querySelectorAll<HTMLElement>('.lg-theme-host')]
    expect(hosts).toHaveLength(2)
    const nested = hosts.find((h) => h.getAttribute('data-theme') === 'dark')!
    expect(nested).toHaveAttribute('data-accent', 'custom')
    expect(nested.style.getPropertyValue('--lg-accent')).toBe('#ff4d00')
  })

  it('renders a popover inside the scope host, not bare in the body', async () => {
    const user = userEvent.setup()
    render(
      <ThemeProvider accent="teal">
        <Popover>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent>Hello</PopoverContent>
        </Popover>
      </ThemeProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Open' }))
    const content = await screen.findByText('Hello')
    const host = content.closest('.lg-theme-host')
    expect(host).not.toBeNull()
    expect(host).toHaveAttribute('data-accent', 'teal')
  })
})
