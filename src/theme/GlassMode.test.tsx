import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { GlassSurface } from '../components/GlassSurface'
import { ThemeProvider, useGlassMode } from './ThemeProvider'

function Mode() {
  return <output data-testid="mode">{useGlassMode()}</output>
}

const glassOf = (testId: string) => screen.getByTestId(testId).closest('.liqui-glass')

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.querySelectorAll('.lg-theme-host').forEach((n) => n.remove())
})

describe('ThemeProvider glass', () => {
  it('is full, with no attribute, when unset', () => {
    render(
      <ThemeProvider data-testid="scope">
        <Mode />
      </ThemeProvider>,
    )
    expect(screen.getByTestId('scope')).not.toHaveAttribute('data-glass')
    expect(screen.getByTestId('mode')).toHaveTextContent('full')
  })

  it('sets data-glass on the scope and on its overlay host', () => {
    render(
      <ThemeProvider glass="lite" data-testid="scope">
        <Mode />
      </ThemeProvider>,
    )
    expect(screen.getByTestId('scope')).toHaveAttribute('data-glass', 'lite')
    expect(screen.getByTestId('mode')).toHaveTextContent('lite')
    expect(document.querySelector('.lg-theme-host')).toHaveAttribute('data-glass', 'lite')
  })

  it('draws solid glass when off and frost when lite', () => {
    render(
      <>
        <ThemeProvider glass="off">
          <GlassSurface data-testid="off">Off</GlassSurface>
        </ThemeProvider>
        <ThemeProvider glass="lite">
          <GlassSurface data-testid="lite">Lite</GlassSurface>
        </ThemeProvider>
      </>,
    )
    expect(glassOf('off')).toHaveClass('liqui-glass--solid')
    expect(glassOf('lite')).toHaveClass('liqui-glass--frost')
    // Solid glass samples nothing behind it.
    const backdrop = glassOf('off')!.querySelector('.liqui-glass__backdrop') as HTMLElement | null
    expect(backdrop?.style.backdropFilter ?? '').toBe('')
  })

  it('inherits the mode of the parent scope unless it sets its own', () => {
    render(
      <ThemeProvider glass="off">
        <ThemeProvider accent="purple">
          <Mode />
        </ThemeProvider>
        <ThemeProvider glass="full">
          <output data-testid="inner">
            <InnerMode />
          </output>
        </ThemeProvider>
      </ThemeProvider>,
    )
    expect(screen.getByTestId('mode')).toHaveTextContent('off')
    expect(screen.getByTestId('inner')).toHaveTextContent('full')
  })

  it('auto follows reduced transparency', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('prefers-reduced-transparency'),
      media: query,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      onchange: null,
      dispatchEvent: () => false,
    }))
    render(
      <ThemeProvider glass="auto" data-testid="scope">
        <Mode />
      </ThemeProvider>,
    )
    expect(screen.getByTestId('scope')).toHaveAttribute('data-glass', 'off')
    expect(screen.getByTestId('mode')).toHaveTextContent('off')
  })

  it('auto picks lite on a weak device', () => {
    vi.spyOn(navigator, 'hardwareConcurrency', 'get').mockReturnValue(2)
    render(
      <ThemeProvider glass="auto">
        <Mode />
      </ThemeProvider>,
    )
    expect(screen.getByTestId('mode')).toHaveTextContent('lite')
  })

  it('reads a data-glass attribute without a provider', () => {
    render(
      <div data-glass="off">
        <GlassSurface data-testid="attr">Attr</GlassSurface>
      </div>,
    )
    expect(glassOf('attr')).toHaveClass('liqui-glass--solid')
  })
})

function InnerMode() {
  return <>{useGlassMode()}</>
}
