'use client'
import * as MenuPrimitive from '@radix-ui/react-menubar'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { MenuCheckedStore, textOf, useMenuChecked } from '../../lib/menu-checked'
import { GlassSurface } from '../GlassSurface'
import { usePortalContainer } from '../../theme'

export const MenubarMenu = MenuPrimitive.Menu
export const MenubarGroup = MenuPrimitive.Group
export const MenubarSub = MenuPrimitive.Sub
export const MenubarRadioGroup = MenuPrimitive.RadioGroup

function MenuPanel({ children }: { children: ReactNode }) {
  return (
    <GlassSurface
      radius="menu"
      elevation="float"
      material="thick"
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

export const MenubarContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof MenuPrimitive.Content>
>(function MenubarContent(
  { className, children, align = 'start', sideOffset = 8, collisionPadding = 12, ...props },
  ref,
) {
  return (
    <MenuPrimitive.Portal container={usePortalContainer()}>
      <MenuPrimitive.Content
        ref={ref}
        align={align}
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

export const MenubarSubContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof MenuPrimitive.SubContent>
>(function MenubarSubContent(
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

export interface MenubarItemProps
  extends ComponentPropsWithoutRef<typeof MenuPrimitive.Item>, ItemExtras {
  /** `default`, or `destructive` (red, for delete-like actions). */
  tone?: 'default' | 'destructive'
}

export const MenubarItem = forwardRef<HTMLDivElement, MenubarItemProps>(function MenubarItem(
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
})

export interface MenubarCheckboxItemProps
  extends
    Omit<ComponentPropsWithoutRef<typeof MenuPrimitive.CheckboxItem>, 'defaultChecked'>,
    ItemExtras {
  /**
   * Initial state when `checked` is not given: the item then toggles itself when chosen, and the
   * menu remembers it across closing and reopening (keyed by the item's text, or `textValue`).
   * `onCheckedChange` still fires. Pass `checked` and `onCheckedChange` to control it.
   * @default false
   */
  defaultChecked?: boolean | 'indeterminate'
}

export const MenubarCheckboxItem = forwardRef<HTMLDivElement, MenubarCheckboxItemProps>(
  function MenubarCheckboxItem(
    {
      className,
      children,
      icon,
      shortcut,
      checked,
      defaultChecked = false,
      onCheckedChange,
      ...props
    },
    ref,
  ) {
    // Radix menu checkbox items are controlled only; without `checked`, the menu root keeps the
    // state, so it survives the menu closing (its items unmount).
    const [value, setValue] = useMenuChecked(
      checked,
      defaultChecked,
      onCheckedChange,
      props.textValue ?? textOf(children),
    )
    return (
      <MenuPrimitive.CheckboxItem
        ref={ref}
        className={cx('lg-menu-item', className)}
        checked={value}
        onCheckedChange={setValue}
        {...props}
      >
        <MenuPrimitive.ItemIndicator className="lg-menu-check">
          <CheckGlyph />
        </MenuPrimitive.ItemIndicator>
        <span className="lg-menu-label">{children}</span>
        <Trailing icon={icon} shortcut={shortcut} />
      </MenuPrimitive.CheckboxItem>
    )
  },
)

export interface MenubarRadioItemProps
  extends ComponentPropsWithoutRef<typeof MenuPrimitive.RadioItem>, ItemExtras {}

export const MenubarRadioItem = forwardRef<HTMLDivElement, MenubarRadioItemProps>(
  function MenubarRadioItem({ className, children, icon, shortcut, ...props }, ref) {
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

export interface MenubarSubTriggerProps extends ComponentPropsWithoutRef<
  typeof MenuPrimitive.SubTrigger
> {
  /** Leading icon (an SVG); takes the text colour. */
  icon?: ReactNode
}

export const MenubarSubTrigger = forwardRef<HTMLDivElement, MenubarSubTriggerProps>(
  function MenubarSubTrigger({ className, children, icon, ...props }, ref) {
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

export const MenubarLabel = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof MenuPrimitive.Label>
>(function MenubarLabel({ className, ...props }, ref) {
  return <MenuPrimitive.Label ref={ref} className={cx('lg-menu-section', className)} {...props} />
})

export const MenubarSeparator = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof MenuPrimitive.Separator>
>(function MenubarSeparator({ className, ...props }, ref) {
  return (
    <MenuPrimitive.Separator ref={ref} className={cx('lg-menu-separator', className)} {...props} />
  )
})

/**
 * A glass capsule of menu titles, as on iPadOS 26 and macOS 26. Arrow keys move between the
 * menus; once one is open, hovering another title switches to it.
 */
export const Menubar = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof MenuPrimitive.Root>
>(function Menubar({ className, children, ...props }, ref) {
  return (
    <MenuCheckedStore>
      <MenuPrimitive.Root ref={ref} asChild {...props}>
        <GlassSurface
          radius="pill"
          material="regular"
          elevation="raised"
          specular="edge"
          className={cx('lg-menubar', className)}
        >
          {children}
        </GlassSurface>
      </MenuPrimitive.Root>
    </MenuCheckedStore>
  )
})

export const MenubarTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof MenuPrimitive.Trigger>
>(function MenubarTrigger({ className, ...props }, ref) {
  return (
    <MenuPrimitive.Trigger ref={ref} className={cx('lg-menubar-trigger', className)} {...props} />
  )
})
