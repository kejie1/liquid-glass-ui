'use client'
import * as MenuPrimitive from '@radix-ui/react-dropdown-menu'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { GlassSurface } from '../GlassSurface'
import { usePortalContainer } from '../../theme'

export const DropdownMenu = MenuPrimitive.Root
export const DropdownMenuTrigger = MenuPrimitive.Trigger
export const DropdownMenuGroup = MenuPrimitive.Group
export const DropdownMenuSub = MenuPrimitive.Sub
export const DropdownMenuRadioGroup = MenuPrimitive.RadioGroup

function MenuPanel({ children }: { children: ReactNode }) {
  return (
    <GlassSurface
      radius="menu"
      elevation="float"
      material="regular"
      specular="edge"
      className="lg-menu lg-menu-panel"
    >
      {children}
    </GlassSurface>
  )
}

function CheckGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3.5 8.2 6.4 11l6.1-6.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChevronGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="lg-menu-chevron" aria-hidden="true">
      <path
        d="m6 3.5 4.5 4.5L6 12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

interface ItemExtras {
  /** Trailing SF-Symbol-style icon, as iOS menus put it. */
  icon?: ReactNode
  /** Trailing keyboard shortcut text, e.g. "⌘C". */
  shortcut?: ReactNode
}

function Trailing({ icon, shortcut }: ItemExtras) {
  return (
    <>
      {shortcut ? <span className="lg-menu-shortcut">{shortcut}</span> : null}
      {icon ? (
        <span className="lg-menu-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
    </>
  )
}

export const DropdownMenuContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof MenuPrimitive.Content>
>(function DropdownMenuContent(
  { className, children, sideOffset = 8, collisionPadding = 12, ...props },
  ref,
) {
  return (
    <MenuPrimitive.Portal container={usePortalContainer()}>
      <MenuPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cx('lg-menu-popup', className)}
        {...props}
      >
        <MenuPanel>{children}</MenuPanel>
      </MenuPrimitive.Content>
    </MenuPrimitive.Portal>
  )
})

export const DropdownMenuSubContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof MenuPrimitive.SubContent>
>(function DropdownMenuSubContent(
  { className, children, sideOffset = 4, alignOffset = -6, collisionPadding = 12, ...props },
  ref,
) {
  return (
    <MenuPrimitive.Portal container={usePortalContainer()}>
      <MenuPrimitive.SubContent
        ref={ref}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        className={cx('lg-menu-popup', className)}
        {...props}
      >
        <MenuPanel>{children}</MenuPanel>
      </MenuPrimitive.SubContent>
    </MenuPrimitive.Portal>
  )
})

export interface DropdownMenuItemProps
  extends ComponentPropsWithoutRef<typeof MenuPrimitive.Item>, ItemExtras {
  /** `default`, or `destructive` (red, for delete-like actions). */
  tone?: 'default' | 'destructive'
}

export const DropdownMenuItem = forwardRef<HTMLDivElement, DropdownMenuItemProps>(
  function DropdownMenuItem(
    { className, children, icon, shortcut, tone = 'default', ...props },
    ref,
  ) {
    return (
      <MenuPrimitive.Item
        ref={ref}
        data-tone={tone}
        className={cx('lg-menu-item', className)}
        {...props}
      >
        <span className="lg-menu-label">{children}</span>
        <Trailing icon={icon} shortcut={shortcut} />
      </MenuPrimitive.Item>
    )
  },
)

export interface DropdownMenuCheckboxItemProps
  extends ComponentPropsWithoutRef<typeof MenuPrimitive.CheckboxItem>, ItemExtras {}

export const DropdownMenuCheckboxItem = forwardRef<HTMLDivElement, DropdownMenuCheckboxItemProps>(
  function DropdownMenuCheckboxItem({ className, children, icon, shortcut, ...props }, ref) {
    return (
      <MenuPrimitive.CheckboxItem ref={ref} className={cx('lg-menu-item', className)} {...props}>
        <MenuPrimitive.ItemIndicator className="lg-menu-check">
          <CheckGlyph />
        </MenuPrimitive.ItemIndicator>
        <span className="lg-menu-label">{children}</span>
        <Trailing icon={icon} shortcut={shortcut} />
      </MenuPrimitive.CheckboxItem>
    )
  },
)

export interface DropdownMenuRadioItemProps
  extends ComponentPropsWithoutRef<typeof MenuPrimitive.RadioItem>, ItemExtras {}

export const DropdownMenuRadioItem = forwardRef<HTMLDivElement, DropdownMenuRadioItemProps>(
  function DropdownMenuRadioItem({ className, children, icon, shortcut, ...props }, ref) {
    return (
      <MenuPrimitive.RadioItem ref={ref} className={cx('lg-menu-item', className)} {...props}>
        <MenuPrimitive.ItemIndicator className="lg-menu-check">
          <CheckGlyph />
        </MenuPrimitive.ItemIndicator>
        <span className="lg-menu-label">{children}</span>
        <Trailing icon={icon} shortcut={shortcut} />
      </MenuPrimitive.RadioItem>
    )
  },
)

export interface DropdownMenuSubTriggerProps extends ComponentPropsWithoutRef<
  typeof MenuPrimitive.SubTrigger
> {
  /** Leading icon (an SVG); takes the text colour. */
  icon?: ReactNode
}

export const DropdownMenuSubTrigger = forwardRef<HTMLDivElement, DropdownMenuSubTriggerProps>(
  function DropdownMenuSubTrigger({ className, children, icon, ...props }, ref) {
    return (
      <MenuPrimitive.SubTrigger ref={ref} className={cx('lg-menu-item', className)} {...props}>
        <span className="lg-menu-label">{children}</span>
        {icon ? (
          <span className="lg-menu-icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <ChevronGlyph />
      </MenuPrimitive.SubTrigger>
    )
  },
)

export const DropdownMenuLabel = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof MenuPrimitive.Label>
>(function DropdownMenuLabel({ className, ...props }, ref) {
  return <MenuPrimitive.Label ref={ref} className={cx('lg-menu-section', className)} {...props} />
})

export const DropdownMenuSeparator = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof MenuPrimitive.Separator>
>(function DropdownMenuSeparator({ className, ...props }, ref) {
  return (
    <MenuPrimitive.Separator ref={ref} className={cx('lg-menu-separator', className)} {...props} />
  )
})
