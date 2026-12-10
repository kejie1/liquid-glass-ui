'use client'
import * as NavPrimitive from '@radix-ui/react-navigation-menu'
import { forwardRef, useEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { mergeRefs } from '../../lib/merge-refs'
import { useControllableState } from '../../lib/use-controllable'
import { GlassSurface } from '../GlassSurface'

/**
 * Site navigation: a glass capsule of links and section triggers. Each section opens a glass
 * panel centred under its trigger (kept inside the viewport); moving to another trigger slides
 * and resizes the same panel instead of replacing it.
 */
export const NavigationMenu = forwardRef<
  HTMLElement,
  ComponentPropsWithoutRef<typeof NavPrimitive.Root>
>(function NavigationMenu(
  { className, children, delayDuration = 120, value, defaultValue = '', onValueChange, ...props },
  ref,
) {
  const rootRef = useRef<HTMLElement>(null)
  const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange)

  // Aim the panel at the open trigger. The numbers go onto the root as custom properties (the
  // viewport inherits them; it is not mounted while closed) so no render is needed. CSS clamps
  // the position to the window and animates the move between triggers.
  useEffect(() => {
    const root = rootRef.current
    if (!root || current === '') return
    const place = () => {
      const trigger = root.querySelector<HTMLElement>('.lg-navmenu-trigger[data-state="open"]')
      if (!trigger) return
      const box = root.getBoundingClientRect()
      const at = trigger.getBoundingClientRect()
      root.style.setProperty('--lg-navmenu-center', `${at.left - box.left + at.width / 2}px`)
      root.style.setProperty('--lg-navmenu-root-left', `${box.left}px`)
      root.style.setProperty('--lg-navmenu-vw', `${document.documentElement.clientWidth}px`)
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [current])

  return (
    <NavPrimitive.Root
      ref={mergeRefs(ref, rootRef)}
      delayDuration={delayDuration}
      className={cn('lg-navmenu', className)}
      value={current}
      onValueChange={setCurrent}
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
