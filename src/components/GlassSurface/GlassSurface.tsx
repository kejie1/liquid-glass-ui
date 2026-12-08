import {
  forwardRef,
  useId,
  useRef,
  type ElementType,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { cn } from '../../lib/cn'
import { mergeRefs } from '../../lib/merge-refs'
import { useLiquidGlass } from '../../lib/use-liquid-glass'

export type GlassMaterial = 'regular' | 'clear' | 'thick'
export type GlassRadius = 'pill' | 'field' | 'card' | 'sheet' | 'menu' | 'circle'
export type GlassElevation = 'none' | 'raised' | 'float'
export type GlassSpecular = 'edge' | 'pointer' | 'none'

export interface GlassSurfaceProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType
  material?: GlassMaterial
  radius?: GlassRadius
  elevation?: GlassElevation
  refraction?: boolean
  specular?: GlassSpecular
  interactive?: boolean
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  children?: ReactNode
}

function reducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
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
  const Comp = (as ?? 'div') as ElementType
  const localRef = useRef<HTMLElement>(null)
  const reactId = useId().replace(/:/g, '')
  const filterId = `lg${reactId}`
  useLiquidGlass(localRef, refraction)

  return (
    <Comp
      ref={mergeRefs(localRef, ref as Ref<HTMLElement>)}
      data-filter-id={filterId}
      data-specular={specular}
      data-material={material}
      className={cn(
        'lg-surface',
        `lg-material-${material}`,
        `lg-radius-${radius}`,
        `lg-elev-${elevation}`,
        interactive && 'lg-interactive',
        className,
      )}
      onPointerMove={(event: PointerEvent<HTMLElement>) => {
        onPointerMove?.(event)
        if (specular !== 'pointer' || reducedMotion()) return
        const target = event.currentTarget
        const rect = target.getBoundingClientRect()
        if (rect.width === 0 || rect.height === 0) return
        target.style.setProperty('--lg-px', `${((event.clientX - rect.left) / rect.width) * 100}%`)
        target.style.setProperty('--lg-py', `${((event.clientY - rect.top) / rect.height) * 100}%`)
      }}
      onPointerLeave={(event: PointerEvent<HTMLElement>) => {
        onPointerLeave?.(event)
        event.currentTarget.style.setProperty('--lg-px', '50%')
        event.currentTarget.style.setProperty('--lg-py', '0%')
      }}
      {...props}
    >
      <span className="lg-core" aria-hidden="true" />
      <span className="lg-lens" aria-hidden="true" />
      <span className="lg-sheen" aria-hidden="true" />
      <span className="lg-rim" aria-hidden="true" />
      <span className="lg-content">{children}</span>
    </Comp>
  )
})

export const Glass = GlassSurface
