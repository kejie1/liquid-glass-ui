import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Meter } from './Meter'

describe('Meter', () => {
  it('exposes a meter and colours it by range', () => {
    render(
      <>
        <Meter label="存储空间" value={90} high={80} optimum={20} valueText="58 GB / 64 GB" />
        <Meter aria-label="Battery" value={70} low={20} high={50} optimum={100} />
      </>,
    )
    const storage = screen.getByRole('meter', { name: '存储空间' })
    expect(storage).toHaveAttribute('aria-valuetext', '58 GB / 64 GB')
    expect(storage).toHaveAttribute('data-tone', 'fair')
    expect(screen.getByRole('meter', { name: 'Battery' })).toHaveAttribute('data-tone', 'good')
  })
})
