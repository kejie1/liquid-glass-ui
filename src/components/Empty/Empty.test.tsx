import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Empty, EmptySearch } from './Empty'

describe('Empty', () => {
  it('shows a heading, description and actions, with a decorative icon', () => {
    const { container } = render(
      <Empty
        icon={<svg />}
        title="No Mail"
        description="New messages appear here."
        actions={<button type="button">Refresh</button>}
      />,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'No Mail' })).toBeInTheDocument()
    expect(screen.getByText('New messages appear here.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeInTheDocument()
    expect(container.querySelector('.lg-empty-icon')).toHaveAttribute('aria-hidden', 'true')
  })

  it('has the search preset in English and Chinese', () => {
    render(
      <>
        <EmptySearch query="Half Dom" />
        <EmptySearch query="半圆顶" locale="zh-CN" headingAs="h3" />
      </>,
    )
    expect(screen.getByRole('heading', { name: 'No Results for “Half Dom”' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: '没有“半圆顶”的结果' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Check the spelling or try a new search.')).toBeInTheDocument()
  })
})
