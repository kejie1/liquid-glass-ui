import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './Breadcrumb'

describe('Breadcrumb', () => {
  it('is a named nav with an ordered list, links and the current page', () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Mist Trail</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    )
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
    // Separators are hidden, so the list has the three real items.
    expect(within(nav).getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByText('Mist Trail')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('More')).toHaveClass('lg-sr-only')
  })

  it('renders a router link through asChild, and a glass bar', () => {
    render(
      <Breadcrumb variant="glass" aria-label="Path">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <a href="/parks" data-router="">
                Parks
              </a>
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    )
    const link = screen.getByRole('link', { name: 'Parks' })
    expect(link).toHaveClass('lg-breadcrumb-link')
    expect(link).toHaveAttribute('data-router')
    expect(
      screen.getByRole('navigation', { name: 'Path' }).querySelector('.liqui-glass'),
    ).not.toBeNull()
  })
})
