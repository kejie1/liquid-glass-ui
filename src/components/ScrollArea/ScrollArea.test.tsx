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

  it('stays out of the tab order unless it can scroll', () => {
    render(
      <ScrollArea style={{ height: 120 }} viewportProps={{ 'aria-label': '内容' }}>
        <p>短</p>
      </ScrollArea>,
    )
    // jsdom has no layout: nothing overflows, so the viewport is not a tab stop.
    expect(screen.getByLabelText('内容')).not.toHaveAttribute('tabindex')
  })
})
