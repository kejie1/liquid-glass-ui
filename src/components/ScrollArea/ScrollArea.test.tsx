import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ScrollArea } from './ScrollArea'

describe('ScrollArea', () => {
  it('renders its content in a scrolling viewport', () => {
    const { container } = render(
      <ScrollArea style={{ height: 120 }} viewportProps={{ 'aria-label': '标签', tabIndex: 0 }}>
        <p>第一行</p>
      </ScrollArea>,
    )
    expect(screen.getByText('第一行')).toBeInTheDocument()
    expect(screen.getByLabelText('标签')).toHaveClass('lg-scroll-viewport')
    expect(container.firstChild).toHaveClass('lg-scroll')
  })
})
