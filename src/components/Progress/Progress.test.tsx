import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Progress } from './Progress'

describe('Progress', () => {
  it('reports its value and is named by its label', () => {
    render(<Progress label="下载中" value={30} showValue />)
    const bar = screen.getByRole('progressbar', { name: '下载中' })
    expect(bar).toHaveAttribute('aria-valuenow', '30')
    expect(screen.getByText('30%')).toBeInTheDocument()
  })

  it('omits aria-valuenow when indeterminate', () => {
    render(<Progress aria-label="Syncing" value={null} />)
    const bar = screen.getByRole('progressbar', { name: 'Syncing' })
    expect(bar).not.toHaveAttribute('aria-valuenow')
    expect(bar).toHaveAttribute('data-state', 'indeterminate')
  })
})
