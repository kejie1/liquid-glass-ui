import { act } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { detectGlassMode } from '../vendor/liqui/mode'
import { ThemeProvider, useTheme } from './ThemeProvider'
import { getThemeScript, ThemeScript } from './script'

const root = document.documentElement
const originalMatchMedia = window.matchMedia

function mockMedia(matching: string[]) {
  window.matchMedia = ((q: string) => ({
    matches: matching.includes(q),
    media: q,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

function reset() {
  for (const a of ['data-theme', 'data-glass', 'data-contrast', 'data-lg-theme-script', 'style'])
    root.removeAttribute(a)
  root.classList.remove('dark')
  localStorage.clear()
  window.matchMedia = originalMatchMedia
}
afterEach(reset)

const run = (opts: Parameters<typeof getThemeScript>[0]) => new Function(getThemeScript(opts))()

describe('getThemeScript', () => {
  it('follows the system appearance and marks <html>', () => {
    mockMedia(['(prefers-color-scheme: dark)', '(prefers-contrast: more)'])
    run({ theme: 'system' })
    expect(root.getAttribute('data-theme')).toBe('dark')
    expect(root.classList.contains('dark')).toBe(true)
    expect(root.style.colorScheme).toBe('dark')
    expect(root.getAttribute('data-contrast')).toBe('more')
    expect(root.hasAttribute('data-lg-theme-script')).toBe(true)
    expect(root.hasAttribute('data-glass')).toBe(false)
  })

  it('a stored choice wins over the default; junk in storage is ignored', () => {
    mockMedia(['(prefers-color-scheme: dark)'])
    localStorage.setItem('k', 'light')
    run({ theme: 'system', storageKey: 'k' })
    expect(root.getAttribute('data-theme')).toBe('light')
    localStorage.setItem('k', '<script>')
    run({ theme: 'dark', storageKey: 'k' })
    expect(root.getAttribute('data-theme')).toBe('dark')
  })

  it('resolves glass="auto" like detectGlassMode', () => {
    const nav = navigator as Navigator & { deviceMemory?: number }
    const cases: Array<[number, number | undefined, string[]]> = [
      [8, 8, []],
      [2, undefined, []],
      [4, 4, []],
      [4, undefined, ['(pointer: coarse)']],
      [8, 8, ['(prefers-reduced-transparency: reduce)']],
    ]
    for (const [cores, memory, media] of cases) {
      vi.spyOn(navigator, 'hardwareConcurrency', 'get').mockReturnValue(cores)
      Object.defineProperty(nav, 'deviceMemory', { value: memory, configurable: true })
      vi.spyOn(screen, 'width', 'get').mockReturnValue(390)
      vi.spyOn(screen, 'height', 'get').mockReturnValue(844)
      mockMedia(media)
      run({ glass: 'auto' })
      const expected = detectGlassMode({
        cores,
        memory,
        saveData: false,
        reducedTransparency: media.includes('(prefers-reduced-transparency: reduce)'),
        touchOnly: media.includes('(pointer: coarse)'),
        smallScreen: true,
      })
      expect(root.getAttribute('data-glass'), `${cores} cores, ${memory} GB, ${media}`).toBe(
        expected,
      )
    }
    vi.restoreAllMocks()
  })

  it('escapes the options for HTML', () => {
    expect(getThemeScript({ storageKey: '</script><b>' })).not.toContain('</script>')
  })

  it('ThemeScript renders the script inline', () => {
    const html = renderToString(<ThemeScript storageKey="k" nonce="n" />)
    expect(html).toContain('nonce="n"')
    expect(html).toContain('data-lg-theme-script')
  })
})

describe('ThemeProvider with the script', () => {
  it('hydrates over a pre-set dark <html> without a mismatch and without flashing light', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    mockMedia(['(prefers-color-scheme: dark)'])
    // The server knows nothing: its markup sets no appearance on the wrapper.
    const tree = (
      <ThemeProvider theme="system" glass="auto" accent="purple">
        <p>Body</p>
      </ThemeProvider>
    )
    const html = renderToString(tree)
    expect(html).not.toContain('data-theme')
    expect(html).not.toContain('data-glass')
    run({ theme: 'system', glass: 'auto' })
    const container = document.createElement('div')
    container.innerHTML = html
    document.body.appendChild(container)
    const wrapper = container.firstElementChild as HTMLElement
    // Before hydration the page already reads as dark: the wrapper inherits <html>.
    expect(wrapper.closest('[data-theme]')?.getAttribute('data-theme')).toBe('dark')
    await act(async () => {
      hydrateRoot(container, tree)
    })
    expect(wrapper.getAttribute('data-theme')).toBe('dark')
    // React 18 warns about layout effects in renderToString when `document` exists, which only
    // happens here (a server render inside jsdom); a real server has no document and the hooks
    // fall back to useEffect. Everything else (a hydration mismatch) still fails the test.
    const real = errors.mock.calls.filter(
      ([msg]) =>
        !(typeof msg === 'string' && msg.includes('useLayoutEffect does nothing on the server')),
    )
    expect(real).toEqual([])
    container.remove()
    errors.mockRestore()
  })

  it('setTheme stores the choice and updates <html>', async () => {
    mockMedia([])
    run({ theme: 'system', storageKey: 'lg' })
    let api: ReturnType<typeof useTheme> | undefined
    function Probe() {
      api = useTheme()
      return null
    }
    const tree = (
      <ThemeProvider theme="system" storageKey="lg">
        <Probe />
      </ThemeProvider>
    )
    const container = document.createElement('div')
    container.innerHTML = renderToString(tree)
    document.body.appendChild(container)
    await act(async () => {
      hydrateRoot(container, tree)
    })
    expect(api?.theme).toBe('light')
    expect(api?.setting).toBe('system')
    await act(async () => api?.setTheme('dark'))
    expect(localStorage.getItem('lg')).toBe('dark')
    expect(api?.theme).toBe('dark')
    expect(root.getAttribute('data-theme')).toBe('dark')
    expect((container.firstElementChild as HTMLElement).getAttribute('data-theme')).toBe('dark')
    container.remove()
  })
})
