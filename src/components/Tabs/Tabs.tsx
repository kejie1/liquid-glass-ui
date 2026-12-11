'use client'
import * as TabsPrimitive from '@radix-ui/react-tabs'
import { forwardRef, useCallback, useRef, type ComponentPropsWithoutRef } from 'react'
import { cx } from '../../lib/cx'
import { useIsomorphicLayoutEffect } from '../../lib/use-isomorphic-layout-effect'
import { GlassSurface } from '../GlassSurface'

export const Tabs = TabsPrimitive.Root

export const TabsList = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(function TabsList({ className, children, ...props }, ref) {
  const shellRef = useRef<HTMLDivElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)

  useIsomorphicLayoutEffect(() => {
    const shell = shellRef.current
    const indicator = indicatorRef.current
    if (!shell || !indicator) return

    const move = () => {
      const active = shell.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
      if (!active) return
      indicator.style.width = `${active.offsetWidth}px`
      indicator.style.transform = `translateX(${active.offsetLeft}px)`
    }

    move()
    void document.fonts?.ready?.then(move)
    const mutations = new MutationObserver(move)
    mutations.observe(shell, { attributes: true, subtree: true, attributeFilter: ['data-state'] })
    const resize = new ResizeObserver(move)
    resize.observe(shell)
    return () => {
      mutations.disconnect()
      resize.disconnect()
    }
  }, [])

  return (
    <TabsPrimitive.List ref={ref} className={cx('lg-tabs-list', className)} {...props}>
      <GlassSurface
        ref={shellRef}
        radius="pill"
        material="regular"
        elevation="raised"
        specular="edge"
        className="lg-tabs-shell"
      >
        <span ref={indicatorRef} className="lg-tabs-indicator" aria-hidden="true" />
        {children}
      </GlassSurface>
    </TabsPrimitive.List>
  )
})

export const TabsTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(function TabsTrigger({ className, ...props }, forwardedRef) {
  const el = useRef<HTMLButtonElement | null>(null)
  const ref = useCallback(
    (node: HTMLButtonElement | null) => {
      el.current = node
      if (typeof forwardedRef === 'function') forwardedRef(node)
      else if (forwardedRef) forwardedRef.current = node
    },
    [forwardedRef],
  )
  // A segmented control is a tablist with no panels. Radix still points `aria-controls` at the
  // panel it expects, an id that is not in the document, which is an invalid ARIA reference.
  // Panels that are present (mounted when active) keep theirs.
  useIsomorphicLayoutEffect(() => {
    const node = el.current
    const target = node?.getAttribute('aria-controls')
    if (node && target && !node.ownerDocument.getElementById(target)) {
      node.removeAttribute('aria-controls')
    }
  })
  return <TabsPrimitive.Trigger ref={ref} className={cx('lg-tabs-trigger', className)} {...props} />
})

export const TabsContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(function TabsContent({ className, ...props }, ref) {
  return <TabsPrimitive.Content ref={ref} className={cx('lg-tabs-panel', className)} {...props} />
})
