import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Slider } from './Slider'

describe('Slider', () => {
  it('exposes a named slider and moves with the keyboard', () => {
    const onValueChange = vi.fn()
    render(<Slider aria-label="Volume" defaultValue={[40]} onValueChange={onValueChange} />)
    const thumb = screen.getByRole('slider', { name: 'Volume' })
    expect(thumb).toHaveAttribute('aria-valuenow', '40')
    fireEvent.keyDown(thumb, { key: 'ArrowRight' })
    expect(onValueChange).toHaveBeenCalledWith([41])
  })

  it('renders one thumb per value for a range', () => {
    render(<Slider thumbLabel={['最低', '最高']} defaultValue={[20, 80]} />)
    expect(screen.getAllByRole('slider')).toHaveLength(2)
    expect(screen.getByRole('slider', { name: '最高' })).toHaveAttribute('aria-valuenow', '80')
  })
})
