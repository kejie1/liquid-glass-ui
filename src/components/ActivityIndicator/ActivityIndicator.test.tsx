import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ActivityIndicator } from './ActivityIndicator'

describe('ActivityIndicator', () => {
  it('is a labelled status with eight spokes', () => {
    const { container } = render(<ActivityIndicator label="加载中" size="large" />)
    expect(screen.getByRole('status', { name: '加载中' })).toHaveClass('lg-activity-large')
    expect(container.querySelectorAll('rect')).toHaveLength(8)
  })
})
