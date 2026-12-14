import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { Button, type ButtonProps } from '../Button'
import { GlassSurface } from '../GlassSurface'

export interface NavigationBarProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The centred title; in the large-title mode it sits below the bar. */
  title?: ReactNode
  /** Under the title: a date, a count, a short status. */
  subtitle?: ReactNode
  /**
   * `large` puts a 34pt title under the buttons, for the top of a scroll view; `inline` puts a
   * 17pt title between them, as after scrolling or on a pushed screen.
   * @default 'inline'
   */
  titleDisplay?: 'large' | 'inline'
  /** Buttons on the leading edge, usually a back button. */
  leading?: ReactNode
  /** Buttons on the trailing edge. */
  trailing?: ReactNode
  /**
   * Fade and blur the content scrolling under the bar, the iOS 26 scroll edge effect. Turn on
   * when the bar is pinned over scrolling content.
   * @default false
   */
  scrollEdge?: boolean
  /**
   * Heading level of the title.
   * @default 1
   */
  headingLevel?: 1 | 2 | 3
}

/**
 * The iOS 26 navigation bar: no bar background; glass buttons float at the edges, the title
 * sits between them inline or below them large, and an optional accessory (a search field,
 * a segmented control) follows. `children` is that accessory.
 */
export const NavigationBar = forwardRef<HTMLElement, NavigationBarProps>(function NavigationBar(
  {
    className,
    title,
    subtitle,
    titleDisplay = 'inline',
    leading,
    trailing,
    scrollEdge = false,
    headingLevel = 1,
    children,
    ...props
  },
  ref,
) {
  const Heading = `h${headingLevel}` as const
  const large = titleDisplay === 'large'
  return (
    <header
      ref={ref}
      className={cx('lg-navbar', className)}
      data-display={titleDisplay}
      data-scroll-edge={scrollEdge ? '' : undefined}
      {...props}
    >
      <div className="lg-navbar-row">
        <div className="lg-navbar-leading">{leading}</div>
        {!large && title ? (
          <div className="lg-navbar-inline">
            <Heading className="lg-navbar-title">{title}</Heading>
            {subtitle ? <p className="lg-navbar-subtitle">{subtitle}</p> : null}
          </div>
        ) : (
          <div />
        )}
        <div className="lg-navbar-trailing">{trailing}</div>
      </div>
      {large && title ? (
        <div className="lg-navbar-large">
          <Heading className="lg-navbar-largetitle">{title}</Heading>
          {subtitle ? <p className="lg-navbar-subtitle">{subtitle}</p> : null}
        </div>
      ) : null}
      {children ? <div className="lg-navbar-accessory">{children}</div> : null}
    </header>
  )
})

export interface NavigationBarButtonProps extends Omit<ButtonProps, 'variant'> {
  /**
   * The blue, filled button, for the one primary action (Done, Add).
   * @default false
   */
  prominent?: boolean
}

/** A 44pt glass button for a bar: a circle for an icon (give it aria-label), a capsule for text. */
export const NavigationBarButton = forwardRef<HTMLButtonElement, NavigationBarButtonProps>(
  function NavigationBarButton({ className, prominent = false, size, children, ...props }, ref) {
    const iconOnly = typeof children !== 'string'
    return (
      <Button
        ref={ref}
        variant={prominent ? 'prominent' : 'glass'}
        size={size ?? (iconOnly ? 'icon' : 'md')}
        className={cx('lg-navbar-button', className)}
        {...props}
      >
        {children}
      </Button>
    )
  },
)

export interface NavigationBarBackButtonProps extends Omit<ButtonProps, 'variant' | 'children'> {
  /** The previous screen's title. Without it the button is a chevron-only circle. */
  label?: ReactNode
}

export const NavigationBarBackButton = forwardRef<HTMLButtonElement, NavigationBarBackButtonProps>(
  function NavigationBarBackButton({ className, label, 'aria-label': ariaLabel, ...props }, ref) {
    return (
      <Button
        ref={ref}
        variant="glass"
        size={label ? 'md' : 'icon'}
        aria-label={ariaLabel ?? (label ? undefined : 'Back')}
        className={cx('lg-navbar-button lg-navbar-back', className)}
        data-labelled={label ? '' : undefined}
        {...props}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="lg-navbar-back-chevron">
          <path
            d="M14.5 5 7.5 12l7 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {label ? <span className="lg-navbar-back-label">{label}</span> : null}
      </Button>
    )
  },
)

/** Several bar buttons sharing one glass capsule, as iOS 26 groups related actions. */
export const NavigationBarButtonGroup = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(
  function NavigationBarButtonGroup({ className, children, ...props }, ref) {
    return (
      <GlassSurface
        ref={ref}
        role="group"
        radius="pill"
        material="regular"
        elevation="raised"
        specular="edge"
        className={cx('lg-navbar-group', className)}
        {...props}
      >
        {children}
      </GlassSurface>
    )
  },
)

/** A flat button inside a NavigationBarButtonGroup. */
export const NavigationBarGroupButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function NavigationBarGroupButton({ className, type = 'button', ...props }, ref) {
  return (
    <button ref={ref} type={type} className={cx('lg-navbar-group-button', className)} {...props} />
  )
})
