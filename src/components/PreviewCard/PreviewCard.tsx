'use client'
import * as HoverCardPrimitive from '@radix-ui/react-hover-card'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { cx } from '../../lib/cx'
import { GlassSurface } from '../GlassSurface'
import { usePortalContainer } from '../../theme'

/**
 * A glass preview that appears when the pointer rests on a link or name, the web counterpart
 * of an iOS long-press preview. It adds to the link and never replaces it: keyboard and touch
 * users get the link itself.
 */
export function PreviewCard({
  openDelay = 400,
  closeDelay = 200,
  ...props
}: ComponentPropsWithoutRef<typeof HoverCardPrimitive.Root>) {
  return <HoverCardPrimitive.Root openDelay={openDelay} closeDelay={closeDelay} {...props} />
}

export const PreviewCardTrigger = HoverCardPrimitive.Trigger

export const PreviewCardContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof HoverCardPrimitive.Content>
>(function PreviewCardContent(
  { className, children, sideOffset = 10, collisionPadding = 12, ...props },
  ref,
) {
  return (
    <HoverCardPrimitive.Portal container={usePortalContainer()}>
      <HoverCardPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cx('lg-preview', className)}
        {...props}
      >
        <GlassSurface
          radius="card"
          material="thick"
          elevation="float"
          specular="edge"
          className="lg-preview-panel"
        >
          {children}
        </GlassSurface>
      </HoverCardPrimitive.Content>
    </HoverCardPrimitive.Portal>
  )
})
