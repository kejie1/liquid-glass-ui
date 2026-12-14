'use client'
import { Slot } from '@radix-ui/react-slot'
import {
  forwardRef,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type LiHTMLAttributes,
  type OlHTMLAttributes,
} from 'react'
import { cx } from '../../lib/cx'
import { GlassSurface } from '../GlassSurface'

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  /**
   * `plain`: text on the page. `glass`: a floating glass capsule, like a path bar.
   * @default 'plain'
   */
  variant?: 'plain' | 'glass'
}

/** A trail of links to the current page. Name it with `aria-label` (defaults to "Breadcrumb"). */
export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { className, variant = 'plain', children, 'aria-label': ariaLabel = 'Breadcrumb', ...props },
  ref,
) {
  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      className={cx('lg-breadcrumb', className)}
      data-variant={variant}
      {...props}
    >
      {variant === 'glass' ? (
        <GlassSurface
          radius="pill"
          material="regular"
          elevation="raised"
          specular="edge"
          className="lg-breadcrumb-bar"
        >
          {children}
        </GlassSurface>
      ) : (
        children
      )}
    </nav>
  )
})

export const BreadcrumbList = forwardRef<HTMLOListElement, OlHTMLAttributes<HTMLOListElement>>(
  function BreadcrumbList({ className, ...props }, ref) {
    return <ol ref={ref} className={cx('lg-breadcrumb-list', className)} {...props} />
  },
)

export const BreadcrumbItem = forwardRef<HTMLLIElement, LiHTMLAttributes<HTMLLIElement>>(
  function BreadcrumbItem({ className, ...props }, ref) {
    return <li ref={ref} className={cx('lg-breadcrumb-item', className)} {...props} />
  },
)

export interface BreadcrumbLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /**
   * Render your router's link instead of an <a>, keeping the styling.
   * @default false
   */
  asChild?: boolean
}

export const BreadcrumbLink = forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(
  function BreadcrumbLink({ className, asChild = false, ...props }, ref) {
    const Comp = asChild ? Slot : 'a'
    return <Comp ref={ref} className={cx('lg-breadcrumb-link', className)} {...props} />
  },
)

/** The current page: not a link, `aria-current="page"`. */
export const BreadcrumbPage = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  function BreadcrumbPage({ className, ...props }, ref) {
    return (
      <span
        ref={ref}
        aria-current="page"
        className={cx('lg-breadcrumb-page', className)}
        {...props}
      />
    )
  },
)

/** The chevron between items. Decorative: the list itself conveys the order. */
export const BreadcrumbSeparator = forwardRef<HTMLLIElement, LiHTMLAttributes<HTMLLIElement>>(
  function BreadcrumbSeparator({ className, children, ...props }, ref) {
    return (
      <li
        ref={ref}
        aria-hidden="true"
        className={cx('lg-breadcrumb-separator', className)}
        {...props}
      >
        {children ?? (
          <svg viewBox="0 0 16 16">
            <path
              d="m6 3.5 4.5 4.5L6 12.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </li>
    )
  },
)

/** Stands in for collapsed middle items. Wrap it in a DropdownMenuTrigger to list them. */
export interface BreadcrumbEllipsisProps extends HTMLAttributes<HTMLSpanElement> {
  /** Read by screen readers. Defaults to "More". */
  label?: string
}

export const BreadcrumbEllipsis = forwardRef<HTMLSpanElement, BreadcrumbEllipsisProps>(
  function BreadcrumbEllipsis({ className, label = 'More', ...props }, ref) {
    return (
      <span ref={ref} className={cx('lg-breadcrumb-ellipsis', className)} {...props}>
        <span className="lg-sr-only">{label}</span>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="3.5" cy="8" r="1.4" fill="currentColor" />
          <circle cx="8" cy="8" r="1.4" fill="currentColor" />
          <circle cx="12.5" cy="8" r="1.4" fill="currentColor" />
        </svg>
      </span>
    )
  },
)
