import { useLayoutEffect, type RefObject } from 'react'

const SVG_NS = 'http://www.w3.org/2000/svg'

export function supportsBackdropFilterUrl() {
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') return false
  return (
    CSS.supports('backdrop-filter', 'url("#lg")') ||
    CSS.supports('-webkit-backdrop-filter', 'url("#lg")')
  )
}

function roundedRectSdf(px: number, py: number, width: number, height: number, radius: number) {
  const x = px - width / 2
  const y = py - height / 2
  const hx = Math.max(width / 2 - radius, 0)
  const hy = Math.max(height / 2 - radius, 0)
  const qx = Math.abs(x) - hx
  const qy = Math.abs(y) - hy
  return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - radius
}

interface LensAssets {
  mapUrl: string
  maskUrl: string
  scale: number
}

const cache = new Map<string, LensAssets>()

function clampByte(value: number) {
  return Math.max(0, Math.min(255, Math.round(value)))
}

/** Edge-weighted displacement map. Neutral gray (128) is no shift; the rim samples outward like a convex lens. */
export function buildLens(width: number, height: number, radius: number): LensAssets | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const scaleDown = Math.min(1, 480 / Math.max(width, height))
  const mw = Math.max(8, Math.round(width * scaleDown))
  const mh = Math.max(8, Math.round(height * scaleDown))
  const rad = Math.min(radius * scaleDown, mw / 2, mh / 2)
  // A narrow bezel keeps labels on the opaque center and leaves a visible refractive rim.
  const bezel = Math.min(16 * scaleDown, Math.min(mw, mh) * 0.36)
  const key = `${mw}x${mh}x${Math.round(rad)}x${Math.round(bezel)}`
  const cached = cache.get(key)
  if (cached) return cached

  canvas.width = mw
  canvas.height = mh
  const maskCanvas = document.createElement('canvas')
  maskCanvas.width = mw
  maskCanvas.height = mh
  const maskCtx = maskCanvas.getContext('2d')
  if (!maskCtx) return null

  const disp = ctx.createImageData(mw, mh)
  const mask = maskCtx.createImageData(mw, mh)
  const d = disp.data
  const m = mask.data

  for (let y = 0; y < mh; y++) {
    for (let x = 0; x < mw; x++) {
      const px = x + 0.5
      const py = y + 0.5
      const sd = roundedRectSdf(px, py, mw, mh, rad)
      const i = (y * mw + x) * 4
      let dx = 0
      let dy = 0
      let alpha = 0
      if (sd < 0) {
        const t = Math.min(-sd / bezel, 1)
        const strength = (1 - t) ** 1.15
        const gx = roundedRectSdf(px + 1, py, mw, mh, rad) - sd
        const gy = roundedRectSdf(px, py + 1, mw, mh, rad) - sd
        const gl = Math.hypot(gx, gy) || 1
        dx = (gx / gl) * strength
        dy = (gy / gl) * strength
        // Core mask: transparent at the rim so the lens underneath can show, opaque inward.
        alpha = Math.round(255 * t ** 0.65)
      }
      d[i] = clampByte(128 + dx * 127)
      d[i + 1] = clampByte(128 + dy * 127)
      d[i + 2] = 128
      d[i + 3] = 255
      m[i] = 255
      m[i + 1] = 255
      m[i + 2] = 255
      m[i + 3] = alpha
    }
  }

  ctx.putImageData(disp, 0, 0)
  maskCtx.putImageData(mask, 0, 0)
  const minSide = Math.min(width, height)
  const assets: LensAssets = {
    mapUrl: canvas.toDataURL(),
    maskUrl: maskCanvas.toDataURL(),
    scale: Math.max(42, Math.min(150, minSide * 1.05)),
  }
  if (cache.size > 48) {
    const first = cache.keys().next().value
    if (first) cache.delete(first)
  }
  cache.set(key, assets)
  return assets
}

function filterRoot() {
  let svg = document.getElementById('lg-filter-root') as SVGSVGElement | null
  if (!svg) {
    svg = document.createElementNS(SVG_NS, 'svg')
    svg.id = 'lg-filter-root'
    svg.setAttribute('aria-hidden', 'true')
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'
    document.body.appendChild(svg)
  }
  return svg
}

function upsertFilter(id: string, width: number, height: number, assets: LensAssets) {
  const svg = filterRoot()
  let filter = document.getElementById(id) as SVGFilterElement | null
  if (!filter) {
    filter = document.createElementNS(SVG_NS, 'filter')
    filter.id = id
    filter.setAttribute('color-interpolation-filters', 'sRGB')
    filter.setAttribute('filterUnits', 'userSpaceOnUse')
    filter.setAttribute('primitiveUnits', 'userSpaceOnUse')
    const image = document.createElementNS(SVG_NS, 'feImage')
    image.setAttribute('preserveAspectRatio', 'none')
    image.setAttribute('result', 'map')
    const disp = document.createElementNS(SVG_NS, 'feDisplacementMap')
    disp.setAttribute('in', 'SourceGraphic')
    disp.setAttribute('in2', 'map')
    disp.setAttribute('xChannelSelector', 'R')
    disp.setAttribute('yChannelSelector', 'G')
    filter.append(image, disp)
    svg.appendChild(filter)
  }
  filter.setAttribute('x', '0')
  filter.setAttribute('y', '0')
  filter.setAttribute('width', String(width))
  filter.setAttribute('height', String(height))
  const image = filter.querySelector('feImage')
  const disp = filter.querySelector('feDisplacementMap')
  if (!image || !disp) return
  image.setAttribute('href', assets.mapUrl)
  image.setAttribute('x', '0')
  image.setAttribute('y', '0')
  image.setAttribute('width', String(width))
  image.setAttribute('height', String(height))
  disp.setAttribute('scale', String(Math.round(assets.scale)))
}

function removeFilter(id: string) {
  document.getElementById(id)?.remove()
}

export function useLiquidGlass(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const lens = root.querySelector<HTMLElement>(':scope > .lg-lens')
    const core = root.querySelector<HTMLElement>(':scope > .lg-core')
    const id = root.dataset.filterId
    if (!enabled || !supportsBackdropFilterUrl() || !lens || !core || !id) {
      root.dataset.refract = 'off'
      return
    }

    let frame = 0
    const apply = () => {
      const rect = root.getBoundingClientRect()
      const width = rect.width
      const height = rect.height
      if (width < 2 || height < 2) return
      const computed = getComputedStyle(root)
      let radius = Number.parseFloat(computed.borderTopLeftRadius)
      if (!Number.isFinite(radius)) radius = Math.min(width, height) / 2
      radius = Math.min(Math.max(radius, 0), width / 2, height / 2)
      const assets = buildLens(width, height, radius)
      if (!assets) {
        root.dataset.refract = 'off'
        return
      }
      upsertFilter(id, width, height, assets)
      const blur = computed.getPropertyValue('--lg-lens-blur').trim() || '0.5px'
      const saturate = computed.getPropertyValue('--lg-saturate').trim() || '1.85'
      const filter = `url(#${id}) saturate(${saturate}) blur(${blur})`
      lens.style.backdropFilter = filter
      lens.style.setProperty('-webkit-backdrop-filter', filter)
      // The lens sits under the core and samples the page. The core is punched out at the rim.
      const mask = `url("${assets.maskUrl}")`
      core.style.maskImage = mask
      core.style.setProperty('-webkit-mask-image', mask)
      core.style.maskSize = '100% 100%'
      core.style.maskRepeat = 'no-repeat'
      core.style.setProperty('-webkit-mask-size', '100% 100%')
      core.style.setProperty('-webkit-mask-repeat', 'no-repeat')
      root.dataset.refract = 'on'
    }

    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(apply)
    }
    schedule()
    const observer = new ResizeObserver(schedule)
    observer.observe(root)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      removeFilter(id)
      root.dataset.refract = 'off'
    }
  }, [enabled, ref])
}
