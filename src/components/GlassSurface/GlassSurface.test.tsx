import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { GlassSurface } from './GlassSurface'

describe('GlassSurface', () => {
  it('renders content and moves the specular highlight with the pointer', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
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
    render(<GlassSurface data-testid="glass">Hello glass</GlassSurface>)
    const surface = screen.getByTestId('glass')
    expect(surface).toHaveClass('lg-surface')
    expect(surface).toHaveTextContent('Hello glass')
    fireEvent.pointerMove(surface, { clientX: 50, clientY: 20 })
    expect(surface.style.getPropertyValue('--lg-px')).toBe('25%')
    expect(surface.style.getPropertyValue('--lg-py')).toBe('25%')
    fireEvent.pointerLeave(surface)
    expect(surface.style.getPropertyValue('--lg-px')).toBe('50%')
  })
})
