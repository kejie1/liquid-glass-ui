import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Skeleton, SkeletonText } from './Skeleton'

describe('Skeleton', () => {
  it('is decorative, sized, and animates unless told not to', () => {
    const { container } = render(
      <>
        <Skeleton shape="circle" width={48} height={48} />
        <Skeleton animate={false} radius={4} />
      </>,
    )
    const [circle, still] = container.querySelectorAll('.lg-skeleton')
    expect(circle).toHaveAttribute('aria-hidden', 'true')
    expect(circle).toHaveAttribute('data-shape', 'circle')
    expect(circle).toHaveAttribute('data-animate')
    expect((circle as HTMLElement).style.width).toBe('48px')
    expect(still).not.toHaveAttribute('data-animate')
    expect((still as HTMLElement).style.borderRadius).toBe('4px')
  })

  it('draws text lines with a shorter last line', () => {
    const { container } = render(<SkeletonText lines={3} />)
    const lines = container.querySelectorAll('.lg-skeleton[data-shape="text"]')
    expect(lines).toHaveLength(3)
    expect((lines[2] as HTMLElement).style.width).toBe('62%')
  })
})
