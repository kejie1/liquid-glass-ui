import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { GlassSurface } from './GlassSurface'

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

function mockRect() {
  return vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    bottom: 80,
    right: 200,
    width: 200,
    height: 80,
    toJSON() {},
  })
}

describe('GlassSurface', () => {
  it('renders content and moves the specular highlight with the pointer', async () => {
    mockRect()
    render(<GlassSurface data-testid="glass">Hello glass</GlassSurface>)
    const surface = screen.getByTestId('glass')
    expect(surface).toHaveClass('lg-surface')
    expect(surface).toHaveTextContent('Hello glass')
    fireEvent.pointerMove(surface, { clientX: 50, clientY: 20 })
    await nextFrame()
    expect(surface.style.getPropertyValue('--lg-px')).toBe('25%')
    expect(surface.style.getPropertyValue('--lg-py')).toBe('25%')
    fireEvent.pointerLeave(surface)
    expect(surface.style.getPropertyValue('--lg-px')).toBe('50%')
  })

  it('tracks the pointer at most once a frame, and not a finger', async () => {
    const rect = mockRect()
    render(<GlassSurface data-testid="glass">Glass</GlassSurface>)
    const surface = screen.getByTestId('glass')
    rect.mockClear()
    fireEvent.pointerMove(surface, { clientX: 20, clientY: 8 })
    fireEvent.pointerMove(surface, { clientX: 100, clientY: 40 })
    fireEvent.pointerMove(surface, { clientX: 150, clientY: 60 })
    await nextFrame()
    expect(rect).toHaveBeenCalledTimes(1)
    expect(surface.style.getPropertyValue('--lg-px')).toBe('75%')
    fireEvent.pointerMove(surface, { clientX: 20, clientY: 8, pointerType: 'touch' })
    await nextFrame()
    expect(surface.style.getPropertyValue('--lg-px')).toBe('75%')
  })

  it('does not follow the pointer when data-motion="reduce" is set', async () => {
    mockRect()
    document.documentElement.dataset.motion = 'reduce'
    try {
      render(<GlassSurface data-testid="glass">Glass</GlassSurface>)
      const surface = screen.getByTestId('glass')
      fireEvent.pointerMove(surface, { clientX: 50, clientY: 20 })
      await nextFrame()
      expect(surface.style.getPropertyValue('--lg-px')).not.toBe('25%')
    } finally {
      delete document.documentElement.dataset.motion
    }
  })
})
