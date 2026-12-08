import * as NavPrimitive from '@radix-ui/react-navigation-menu'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { GlassSurface } from '../GlassSurface'

/**
 * Site navigation: a glass capsule of links and section triggers. Each section opens a glass
 * panel under its trigger; hovering across triggers moves between panels.
 */
export const NavigationMenu = forwardRef<
  HTMLElement,
  ComponentPropsWithoutRef<typeof NavPrimitive.Root>
>(function NavigationMenu({ className, children, delayDuration = 120, ...props }, ref) {
  return (
    <NavPrimitive.Root
      ref={ref}
      delayDuration={delayDuration}
      className={cn('lg-navmenu', className)}
      {...props}
    >
      {children}
      {/* Panels render here, outside the capsule, so its clipping never cuts them. */}
      <div className="lg-navmenu-viewport-wrap">
        <NavPrimitive.Viewport className="lg-navmenu-viewport" />
      </div>
    </NavPrimitive.Root>
  )
})

export const NavigationMenuList = forwardRef<
  HTMLUListElement,
  ComponentPropsWithoutRef<typeof NavPrimitive.List>
>(function NavigationMenuList({ className, ...props }, ref) {
  return (
    <GlassSurface
      radius="pill"
      material="regular"
      elevation="raised"
      specular="edge"
      className="lg-navmenu-bar"
    >
      <NavPrimitive.List ref={ref} className={cn('lg-navmenu-list', className)} {...props} />
    </GlassSurface>
  )
})

export const NavigationMenuItem = forwardRef<
  HTMLLIElement,
  ComponentPropsWithoutRef<typeof NavPrimitive.Item>
>(function NavigationMenuItem({ className, ...props }, ref) {
  return <NavPrimitive.Item ref={ref} className={cn('lg-navmenu-item', className)} {...props} />
})

export const NavigationMenuTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof NavPrimitive.Trigger>
>(function NavigationMenuTrigger({ className, children, ...props }, ref) {
  return (
    <NavPrimitive.Trigger ref={ref} className={cn('lg-navmenu-trigger', className)} {...props}>
      {children}
      <svg viewBox="0 0 16 16" className="lg-navmenu-chevron" aria-hidden="true">
        <path
          d="M4 6.2 8 10l4-3.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </NavPrimitive.Trigger>
  )
})

export const NavigationMenuContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof NavPrimitive.Content>
>(function NavigationMenuContent({ className, children, ...props }, ref) {
  return (
    <NavPrimitive.Content ref={ref} className={cn('lg-navmenu-content', className)} {...props}>
      <GlassSurface
        radius="card"
        material="thick"
        elevation="float"
        specular="edge"
        className="lg-navmenu-panel"
      >
        {children}
      </GlassSurface>
    </NavPrimitive.Content>
  )
})

export interface NavigationMenuLinkProps extends ComponentPropsWithoutRef<
  typeof NavPrimitive.Link
> {
  /** Secondary line, for links inside a panel. */
  description?: ReactNode
  /** Leading glyph, for links inside a panel. */
  icon?: ReactNode
}

/**
 * A link. At the top level it sits in the capsule like a trigger; inside a panel, give it a
 * `description` (and optionally an `icon`) for the two-line row.
 */
export const NavigationMenuLink = forwardRef<HTMLAnchorElement, NavigationMenuLinkProps>(
  function NavigationMenuLink({ className, children, description, icon, ...props }, ref) {
    const row = description !== undefined || icon !== undefined
    return (
      <NavPrimitive.Link
        ref={ref}
        className={cn(row ? 'lg-navmenu-link' : 'lg-navmenu-trigger', className)}
        {...props}
      >
        {row ? (
          <>
            {icon ? (
              <span className="lg-navmenu-link-icon" aria-hidden="true">
                {icon}
              </span>
            ) : null}
            <span className="lg-navmenu-link-text">
              <span className="lg-navmenu-link-title">{children}</span>
              {description ? (
                <span className="lg-navmenu-link-description">{description}</span>
              ) : null}
            </span>
          </>
        ) : (
          children
        )}
      </NavPrimitive.Link>
    )
  },
)
