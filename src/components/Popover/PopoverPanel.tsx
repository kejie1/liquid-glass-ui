'use client'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react'
import type { GlassTail, TailSide } from '../../vendor/liqui/tail'
import { GlassSurface } from '../GlassSurface'

const OPPOSITE: Record<TailSide, TailSide> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
}

const TAIL_WIDTH = 24
const TAIL_HEIGHT = 12

/**
 * Where Radix put the arrow, as a `GlassTail` for the panel. Radix still does the placing and
 * the clamping (it knows the anchor and the viewport); this only reads the result off its arrow
 * wrapper and the content's `data-side`, so the glass can grow the tail as part of its own
 * outline. Must live inside the popover content, so it mounts when the content does.
 */
function useArrowTail(enabled: boolean) {
  const arrowRef = useRef<HTMLSpanElement>(null)
  const [tail, setTail] = useState<GlassTail | null>(null)

  useEffect(() => {
    const sentinel = arrowRef.current
    const wrapper = sentinel?.parentElement
    const content = wrapper?.parentElement
    if (!enabled || !sentinel || !wrapper || !content) return
    const read = () => {
      const placed = content.getAttribute('data-side') as TailSide | null
      const horizontal = placed === 'top' || placed === 'bottom'
      // Until Radix has measured, the wrapper has no position yet.
      const positioned = horizontal ? wrapper.style.left !== '' : wrapper.style.top !== ''
      if (!placed || !positioned || wrapper.style.visibility === 'hidden') {
        setTail(null)
        return
      }
      const c = content.getBoundingClientRect()
      const a = sentinel.getBoundingClientRect()
      // Layout size against painted size, so the open animation's scale does not skew it.
      const sx = content.offsetWidth ? c.width / content.offsetWidth : 1
      const sy = content.offsetHeight ? c.height / content.offsetHeight : 1
      const along = horizontal
        ? (a.left + a.width / 2 - c.left) / sx
        : (a.top + a.height / 2 - c.top) / sy
      if (!Number.isFinite(along)) return
      const next: GlassTail = {
        side: OPPOSITE[placed],
        offset: Math.round(along),
        width: TAIL_WIDTH,
        height: TAIL_HEIGHT,
      }
      setTail((prev) =>
        prev && prev.side === next.side && prev.offset === next.offset ? prev : next,
      )
    }
    const frame = requestAnimationFrame(read)
    const mutations = new MutationObserver(read)
    mutations.observe(wrapper, { attributes: true, attributeFilter: ['style'] })
    mutations.observe(content, { attributes: true, attributeFilter: ['data-side'] })
    const resize = new ResizeObserver(read)
    resize.observe(content)
    return () => {
      cancelAnimationFrame(frame)
      mutations.disconnect()
      resize.disconnect()
    }
  }, [enabled])

  return { arrowRef, tail }
}

export interface PopoverPanelProps extends ComponentPropsWithoutRef<typeof GlassSurface> {
  /** Grow the tail that points at the trigger. */
  arrow?: boolean
}

/**
 * The glass panel of a popover, with its tail. Panel and tail are one glass shape: one outline
 * clips the blur, the refraction, the tint, the rim and the shadow, and the optics are computed
 * for that outline, so nothing changes where the tail meets the panel. Use inside
 * `PopoverPrimitive.Content`.
 */
export function PopoverPanel({ arrow = true, children, ...props }: PopoverPanelProps) {
  const { arrowRef, tail } = useArrowTail(arrow)
  return (
    <>
      <GlassSurface {...props} tail={arrow && tail ? tail : undefined}>
        {children}
      </GlassSurface>
      {arrow ? (
        <PopoverPrimitive.Arrow asChild width={TAIL_WIDTH} height={TAIL_HEIGHT}>
          <span ref={arrowRef} className="lg-popover-arrow" aria-hidden="true" />
        </PopoverPrimitive.Arrow>
      ) : null}
    </>
  )
}
