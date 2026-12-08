import * as TabsPrimitive from '@radix-ui/react-tabs'
import { forwardRef, useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import { cn } from '../../lib/cn'
import { GlassSurface } from '../GlassSurface'

export const Tabs = TabsPrimitive.Root

export const TabsList = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(function TabsList({ className, children, ...props }, ref) {
  const shellRef = useRef<HTMLDivElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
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
    <TabsPrimitive.List ref={ref} className={cn('lg-tabs-list', className)} {...props}>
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
>(function TabsTrigger({ className, ...props }, ref) {
  return <TabsPrimitive.Trigger ref={ref} className={cn('lg-tabs-trigger', className)} {...props} />
})

export const TabsContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(function TabsContent({ className, ...props }, ref) {
  return <TabsPrimitive.Content ref={ref} className={cn('lg-tabs-panel', className)} {...props} />
})
