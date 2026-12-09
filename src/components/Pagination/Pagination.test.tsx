import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Pagination, paginationRange } from './Pagination'

describe('paginationRange', () => {
  it('collapses long ranges around the current page', () => {
    expect(paginationRange(1, 5)).toEqual([1, 2, 3, 4, 5])
    expect(paginationRange(6, 12)).toEqual([1, 'gap', 5, 6, 7, 'gap', 12])
    expect(paginationRange(1, 12)).toEqual([1, 2, 3, 4, 5, 'gap', 12])
    expect(paginationRange(12, 12)).toEqual([1, 'gap', 8, 9, 10, 11, 12])
  })
})

describe('Pagination', () => {
  it('is a named nav with the current page marked', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pagination count={12} defaultPage={6} onPageChange={onPageChange} />)
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Page 6' })).toHaveAttribute('aria-current', 'page')
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(onPageChange).toHaveBeenLastCalledWith(7)
    expect(screen.getByRole('button', { name: 'Page 7' })).toHaveAttribute('aria-current', 'page')
    await user.click(screen.getByRole('button', { name: 'Page 12' }))
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled()
  })

  it('has a compact, localised form', () => {
    render(<Pagination count={20} defaultPage={7} variant="compact" locale="zh-CN" />)
    expect(screen.getByRole('navigation', { name: '分页' })).toHaveTextContent('第 7 / 20 页')
    expect(screen.getByRole('button', { name: '上一页' })).toBeEnabled()
  })
})
