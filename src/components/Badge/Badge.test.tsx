import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge } from './Badge'

describe('Badge', () => {
  it('renders its label', () => {
    render(<Badge variant="danger">3</Badge>)
    expect(screen.getByText('3')).toBeInTheDocument()
  })
})
