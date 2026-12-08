import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PreviewCard, PreviewCardContent, PreviewCardTrigger } from './PreviewCard'

describe('PreviewCard', () => {
  it('renders the preview when open and keeps the link', () => {
    render(
      <PreviewCard defaultOpen>
        <PreviewCardTrigger href="#half-dome">Half Dome</PreviewCardTrigger>
        <PreviewCardContent>
          <p>海拔 2,694 米</p>
        </PreviewCardContent>
      </PreviewCard>,
    )
    expect(screen.getByRole('link', { name: 'Half Dome' })).toHaveAttribute('href', '#half-dome')
    expect(screen.getByText('海拔 2,694 米')).toBeInTheDocument()
  })
})
