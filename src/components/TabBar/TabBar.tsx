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
  /** 这一项的值。 */
  value: string
  /** 图标下方的文字，也是无障碍名称。 */
  label: string
  /** 图标（SVG），随文字颜色。 */
  icon?: ReactNode
  /**
   * 是否为当前项（由 `TabBar` 注入，一般不用手写）。
   * @default false
   */
  selected?: boolean
  /** 点击这一项时调用（由 `TabBar` 注入，一般不用手写）。 */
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
  /** 受控的当前项。 */
  value?: string
  /** 非受控时的初始项。 */
  defaultValue?: string
  /** 切换项时调用。 */
  onValueChange?: (value: string) => void
  /** `TabBarItem` 列表。 */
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
