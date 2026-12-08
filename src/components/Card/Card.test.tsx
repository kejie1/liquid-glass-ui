import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Card, CardDescription, CardHeader, CardTitle } from './Card'

describe('Card', () => {
  it('renders title and description', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Half Dome</CardTitle>
          <CardDescription>Valley view</CardDescription>
        </CardHeader>
      </Card>,
    )
    expect(screen.getByRole('heading', { name: 'Half Dome' })).toBeInTheDocument()
    expect(screen.getByText('Valley view')).toBeInTheDocument()
  })
})
