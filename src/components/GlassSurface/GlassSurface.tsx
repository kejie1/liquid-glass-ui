'use client'
import {
  forwardRef,
  useId,
  type ElementType,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { cx } from '../../lib/cx'
import { mergeRefs } from '../../lib/merge-refs'
import { LiquiGlass } from '../../vendor/liqui/LiquiGlass'
import type { GlassTail } from '../../vendor/liqui/tail'

export type GlassMaterial = 'regular' | 'clear' | 'thick'
export type GlassRadius = 'pill' | 'field' | 'card' | 'sheet' | 'menu' | 'circle'
export type GlassElevation = 'none' | 'raised' | 'float'
export type GlassSpecular = 'edge' | 'pointer' | 'none'

export interface GlassSurfaceProps extends HTMLAttributes<HTMLElement> {
  /** The element or component to render. Defaults to `div`. */
  as?: ElementType
  /**
   * Material: `regular` (the default), `clear` (almost transparent) or `thick` (heavier frost).
   * `thick` with `elevation="float"` is the floating-panel material that popovers, menus, dialogs,
   * sheets and toasts use: the blur and tint density of a Card (`.lg-standard`).
   */
  material?: GlassMaterial
  /** Corner preset: `pill`, `field`, `card` (the default), `sheet`, `menu` or `circle`. */
  radius?: GlassRadius
  /** Shadow: `none`, `raised` (the default) or `float` (an overlay, deeper shadow). */
  elevation?: GlassElevation
  /**
   * Whether to refract. `false` keeps only the frost, without the SVG filter, which is cheaper.
   * Defaults to `true`.
   */
  refraction?: boolean
  /** Highlight: `pointer`, follows the pointer (the default); `edge`, only the rim; `none`. */
  specular?: GlassSpecular
  /**
   * A clickable surface: pointer cursor, a deeper shadow on hover and it scales down slightly when pressed.
   * Defaults to `false`.
   */
  interactive?: boolean
  /**
   * Disabled: with `interactive` it dims and shows the not-allowed cursor; with `as="button"` it
   * also blocks clicks.
   */
  disabled?: boolean
  /** The button type when `as="button"`. */
  type?: 'button' | 'submit' | 'reset'
  /** Grow a tail (a popover's pointer) as part of the surface's outline. */
  tail?: GlassTail
  /** The content of the surface. */
  children?: ReactNode
}

const RADIUS: Record<GlassRadius, number> = {
  pill: 999,
  circle: 999,
  field: 12,
  card: 22,
  sheet: 28,
  menu: 16,
}

/** Bezel width as a fraction of a typical control, matching liqui's per-component scale. */
const BEZEL: Record<GlassRadius, number> = {
  pill: 11,
  circle: 8,
  field: 16,
  card: 26,
  sheet: 28,
  menu: 22,
}

const REFRACTION: Record<GlassRadius, number> = {
  pill: 48,
  circle: 40,
  field: 80,
  card: 120,
  sheet: 130,
  menu: 100,
}

export const FROST: Record<GlassMaterial, number> = {
  clear: 0.06,
  regular: 0.32,
  thick: 0.72,
}

/**
 * Floating panels (`elevation="float"`, `material="thick"`): the blur passed to the glass, which
 * adds `FROST.thick × 14`, so the backdrop gets 28px, the blur of `.lg-standard` (Card).
 */
export const PANEL_BLUR = 18
export const PANEL_SATURATION = 1.5

/** The system setting, or `data-motion="reduce"` on <html> (an app's own switch, or a story). */
function reducedMotion() {
  return (
    typeof window !== 'undefined' &&
    (document.documentElement.dataset.motion === 'reduce' ||
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches))
  )
}

/**
 * The pointer highlight, at most once a frame per surface. Pointer events arrive faster than
 * frames on most hardware, and each one used to read a fresh bounding rect and write two
 * custom properties — a forced layout per event once anything else had written styles.
 */
const pending = new WeakMap<HTMLElement, { x: number; y: number; frame: number }>()

function trackPointer(el: HTMLElement, x: number, y: number) {
  const queued = pending.get(el)
  if (queued) {
    queued.x = x
    queued.y = y
    return
  }
  const entry = { x, y, frame: 0 }
  pending.set(el, entry)
  entry.frame = requestAnimationFrame(() => {
    pending.delete(el)
    if (reducedMotion()) return
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    el.style.setProperty('--lg-px', `${((entry.x - rect.left) / rect.width) * 100}%`)
    el.style.setProperty('--lg-py', `${((entry.y - rect.top) / rect.height) * 100}%`)
  })
}

function stopTracking(el: HTMLElement) {
  const queued = pending.get(el)
  if (!queued) return
  cancelAnimationFrame(queued.frame)
  pending.delete(el)
}

export const GlassSurface = forwardRef<HTMLElement, GlassSurfaceProps>(function GlassSurface(
  {
    as,
    material = 'regular',
    radius = 'card',
    elevation = 'raised',
    refraction = true,
    specular = 'pointer',
    interactive = false,
    className,
    children,
    onPointerMove,
    onPointerLeave,
    ...props
  },
  ref,
) {
  const filterId = useId()
  // A floating panel (popover, menu, dialog, sheet, toast, time and date pickers…) carries text
  // over whatever is behind it, so it gets the material of a content panel (.lg-standard: 28px
  // of blur, saturate 1.5) rather than the light frost of a 44px control. With the panel tint in
  // glass.css it is as calm as a Card over a busy backdrop. PANEL_BLUR + thick frost × 14 = 28.
  const panel = elevation === 'float' && material === 'thick'
  return (
    <LiquiGlass
      {...props}
      ref={mergeRefs(ref as Ref<HTMLDivElement>, undefined)}
      data-filter-id={filterId.replace(/:/g, '')}
      data-specular={specular}
      data-material={material}
      data-elevation={elevation}
      data-as={as ? String(as) : 'div'}
      material={refraction ? 'auto' : 'frost'}
      frost={FROST[material]}
      radius={RADIUS[radius]}
      bezel={BEZEL[radius]}
      refraction={REFRACTION[radius]}
      blur={material === 'clear' ? 1 : panel ? PANEL_BLUR : 2}
      saturation={panel ? PANEL_SATURATION : undefined}
      specular={specular === 'none' ? 0 : 0.85}
      dispersion={material === 'clear' ? 0.12 : 0}
      elevated={elevation === 'float'}
      corner={radius === 'pill' || radius === 'circle' ? 'round' : 'squircle'}
      className={cx('lg-surface', interactive && 'lg-interactive', className)}
      contentClassName="lg-content"
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        onPointerMove?.(event as unknown as PointerEvent<HTMLElement>)
        // A finger drags the page, not a light across the glass: tracking it would only add
        // style writes to every scroll frame.
        if (specular !== 'pointer' || event.pointerType === 'touch') return
        trackPointer(event.currentTarget, event.clientX, event.clientY)
      }}
      onPointerLeave={(event: PointerEvent<HTMLDivElement>) => {
        onPointerLeave?.(event as unknown as PointerEvent<HTMLElement>)
        stopTracking(event.currentTarget)
        event.currentTarget.style.setProperty('--lg-px', '50%')
        event.currentTarget.style.setProperty('--lg-py', '0%')
      }}
    >
      {children}
    </LiquiGlass>
  )
})

export const Glass = GlassSurface
