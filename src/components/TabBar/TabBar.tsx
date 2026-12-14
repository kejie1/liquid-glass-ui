'use client'
import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { cx } from '../../lib/cx'
import { useIsomorphicLayoutEffect } from '../../lib/use-isomorphic-layout-effect'
import { mergeRefs } from '../../lib/merge-refs'
import { GlassSurface } from '../GlassSurface'

export interface TabBarItemProps {
  /** This item's value. */
  value: string
  /** Text under the icon; also the accessible name. */
  label: string
  /** The icon (an SVG); takes the text colour. */
  icon?: ReactNode
  /**
   * Whether this is the selected item (set by `TabBar`; rarely written by hand).
   * @default false
   */
  selected?: boolean
  /** Called when this item is clicked (set by `TabBar`; rarely written by hand). */
  onSelect?: () => void
}

export const TabBarItem = forwardRef<HTMLButtonElement, TabBarItemProps>(function TabBarItem(
  { value, label, icon, selected = false, onSelect },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      className="lg-tab"
      data-value={value}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
    >
      {icon}
      <span>{label}</span>
    </button>
  )
})

export interface TabBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** The selected item (controlled). */
  value?: string
  /** The initially selected item (uncontrolled). */
  defaultValue?: string
  /** Called with the item's value when another item is chosen. */
  onValueChange?: (value: string) => void
  /** The `TabBarItem`s. */
  children?: ReactNode
}

export const TabBar = forwardRef<HTMLDivElement, TabBarProps>(function TabBar(
  { value, defaultValue, onValueChange, children, className, ...props },
  ref,
) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const current = value ?? uncontrolled
  const rootRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)

  const select = (next: string) => {
    if (value === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current
    const pill = pillRef.current
    if (!root || !pill) return
    const move = () => {
      const active = root.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
      if (!active) return
      pill.style.width = `${active.offsetWidth}px`
      pill.style.transform = `translateX(${active.offsetLeft}px)`
    }
    move()
    // Re-measure when the bar resizes or the web font lands, or the pill is left where the
    // first (fallback-font) layout put it.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(move)
    observer?.observe(root)
    void document.fonts?.ready?.then(move)
    return () => observer?.disconnect()
  }, [current, children])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const tabs = [...(rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [])]
    const index = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true')
    if (index < 0) return
    let next = index
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = tabs.length - 1
    else return
    event.preventDefault()
    const tab = tabs[next]
    tab?.focus()
    const nextValue = tab?.dataset.value
    if (nextValue) select(nextValue)
  }

  return (
    <GlassSurface
      ref={mergeRefs(rootRef, ref as Ref<HTMLElement>)}
      role="tablist"
      radius="sheet"
      elevation="float"
      material="regular"
      specular="pointer"
      className={cx('lg-tabbar', className)}
      onKeyDown={onKeyDown}
      {...props}
    >
      <span ref={pillRef} className="lg-tabbar-pill" aria-hidden="true" />
      {Children.map(children, (child) => {
        if (!isValidElement<TabBarItemProps>(child)) return child
        const element = child as ReactElement<TabBarItemProps>
        return cloneElement(element, {
          selected: element.props.value === current,
          onSelect: () => select(element.props.value),
        })
      })}
    </GlassSurface>
  )
})
