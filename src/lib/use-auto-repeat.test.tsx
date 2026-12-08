import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Stepper } from '../components/Stepper'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('press-and-hold', () => {
  it('repeats while held and stops on release', () => {
    const onValueChange = vi.fn()
    render(<Stepper aria-label="Count" defaultValue={0} max={100} onValueChange={onValueChange} />)
    const increase = screen.getByRole('button', { name: 'Increase' })
    fireEvent.pointerDown(increase, { button: 0 })
    expect(onValueChange).toHaveBeenLastCalledWith(1)
    vi.advanceTimersByTime(400 + 70 * 4)
    const held = onValueChange.mock.calls.length
    expect(held).toBeGreaterThanOrEqual(5)
    fireEvent.pointerUp(window)
    vi.advanceTimersByTime(1000)
    expect(onValueChange).toHaveBeenCalledTimes(held)
  })

  it('steps once for a keyboard click', () => {
    const onValueChange = vi.fn()
    render(<Stepper aria-label="Count" defaultValue={3} onValueChange={onValueChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'Decrease' }), { detail: 0 })
    expect(onValueChange).toHaveBeenCalledWith(2)
  })
})
