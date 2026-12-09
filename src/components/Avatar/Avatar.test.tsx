import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Avatar, initialsOf } from './Avatar'

describe('Avatar', () => {
  it('derives initials for Latin and CJK names', () => {
    expect(initialsOf('Jony Appleseed')).toBe('JA')
    expect(initialsOf('ada')).toBe('A')
    expect(initialsOf('李雷')).toBe('李')
  })

  it('labels the fallback with the name', () => {
    render(<Avatar name="韩梅梅" size="lg" />)
    expect(screen.getByRole('img', { name: '韩梅梅' })).toHaveTextContent('韩')
  })

  it('is decorative when it has neither a picture nor a name', () => {
    const { container } = render(<Avatar />)
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
