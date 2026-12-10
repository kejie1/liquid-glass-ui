'use client'
/* Adapted from @liqui-design/glass
 * https://github.com/leefanv/liqui-design
 * Copyright (c) 2026 Fan Li
 * SPDX-License-Identifier: MIT
 */
import * as React from 'react'
import { ensureFilter, prewarmImage, releaseFilter, retainFilter } from './filterRegistry'
import { BackdropContext, NestedGlassContext } from './backdrop'
import { useGlassTheme } from './theme'
import { useIsomorphicLayoutEffect } from '../../lib/use-isomorphic-layout-effect'
import { glassStats, registerStatsProbe } from './stats'
import { GlassModeContext } from './modeContext'
import {
  reducedTransparencySnapshot,
  resolveGlassMode,
  subscribeReducedTransparency,
  type ResolvedGlassMode,
} from './mode'
import {
  JOIN_FILLET,
  JOIN_SOFTNESS,
  outlinePath,
  polygonField,
  tailExtents,
  tailPolygon,
  type GlassTail,
  type PolygonField,
} from './tail'
import './glass.css'

/**
 * Refraction (backdrop-filter: url(#svg-filter)) currently only renders in
 * Chromium. Safari silently drops the whole backdrop-filter value when an SVG
 * reference is present; Firefox ignores it too. WebKit has an implementation
 * in review (bug 245510, PRs from July 2026) — when Safari ships it, raise the
 * version gate below.
 */
const SAFARI_REFRACTION_MIN = Infinity // TODO: set once WebKit bug 245510 ships
const FIREFOX_REFRACTION_MIN = Infinity

/**
 * Any backdrop-filter at all. Safari before 18 only knows the -webkit- name, so
 * the unprefixed check alone would call Safari 15–17 filterless. Without it
 * (Firefox < 103, or the pref turned off) a frost surface would be a bare tint
 * over sharp content, so auto material drops to the clear tier, whose wash is
 * dense enough to read on its own.
 */
const supportsBackdrop =
  typeof window === 'undefined' ||
  typeof CSS === 'undefined' ||
  CSS.supports('backdrop-filter', 'blur(1px)') ||
  CSS.supports('-webkit-backdrop-filter', 'blur(1px)')

const supportsRefraction = (() => {
  if (typeof window === 'undefined' || typeof CSS === 'undefined') return false
  // Refraction needs the unprefixed property: the -webkit- one never takes url().
  if (!CSS.supports('backdrop-filter', 'blur(1px)')) return false
  const ua = navigator.userAgent
  const firefox = ua.match(/firefox\/(\d+)/i)
  if (firefox) return Number(firefox[1]) >= FIREFOX_REFRACTION_MIN
  const isSafari = /^((?!chrome|chromium|edg|android).)*safari/i.test(ua)
  if (isSafari) {
    const version = ua.match(/version\/(\d+)/i)
    return Number(version?.[1] ?? 0) >= SAFARI_REFRACTION_MIN
  }
  return true // Chromium
})()

export type GlassMaterial = 'auto' | 'frost' | 'clear'
export type GlassProfile = 'squircle' | 'convex' | 'rim'
/**
 * How the surface is lit and toned — orthogonal to the optics dials.
 *
 * - 'classic' — light from above and below: the top and bottom arcs catch a
 *   highlight, the flanks fall into a thin shade, and a frosted tint carries
 *   legibility.
 * - 'prism' — the look of glass type: one key light (from above by default,
 *   see `lightAngle`), so the edges facing it catch a crisp highlight and
 *   the edges facing away a dark rim; a hairline around the whole outline;
 *   a brightened, lightly tinted interior. Reads as a cut slab rather than a
 *   frosted pane, and wants a narrow bezel, a soft bend and a colour fringe
 *   at the edge (see `prismGlassTheme`).
 */
export type GlassFinish = 'classic' | 'prism'

/**
 * The lighting dials. Not prism-specific: every finish has a value for each,
 * and a finish is just a light *model* (`classic` = a dual light along one
 * axis, `prism` = a single key light) plus these defaults (`FINISH_LIGHTING`).
 * Any of them can be set on the theme or on a surface; unset ones fall back to
 * the finish's own.
 */
export interface GlassLighting {
  /**
   * Direction the light comes from, in degrees clockwise from straight up:
   * 0 = above, −45 = top left, 45 = top right. Classic lights both ends of
   * this axis; prism only the end it names.
   */
  lightAngle: number
  /** Strength of the shade on the edges facing away from the light, 0–1. */
  edgeShade: number
  /**
   * Opacity of a ~0.6px line around the whole outline, 0–1. Dark in the light
   * appearance and light in the dark one, so the outline never sinks into a
   * backdrop of its own tone.
   */
  hairline: number
  /** Brightness pushed through the glass; 1 leaves the backdrop as it is. */
  brightness: number
  /** Tint opacity left at frost 0, 0–1 — how far from truly clear the glass gets. */
  tintFloor: number
}

export const FINISH_LIGHTING: Record<GlassFinish, GlassLighting> = {
  // Edge shade is the opacity of a one-device-pixel line, before `specular`:
  // classic's 0.8 at the default specular 0.85 darkens the flank by about
  // two thirds, a little past the system's ~55% — both finishes were settled
  // by eye on the home stage, this one at that specular.
  classic: { lightAngle: 0, edgeShade: 0, hairline: 0, brightness: 1, tintFloor: 0.25 },
  prism: { lightAngle: 1, edgeShade: 0.48, hairline: 0.35, brightness: 1.14, tintFloor: 0.08 },
}

/** Shade is stronger in the dark appearance, where a dim rim reads weaker. */
const DARK_SHADE = 1.25

/**
 * Squircle corners read "less round" than circular ones at the same radius —
 * the superellipse hugs the corner and keeps its curvature away from the
 * edges — so surfaces looked tighter than the circular-corner releases at
 * identical numbers. Where the squircle actually renders, the declared
 * radius is inflated to restore the perceived corner size; elsewhere the
 * value passes through and the look matches older releases exactly. The
 * inflated radius feeds both --lq-radius and the displacement map, so clip
 * and optics stay on one geometry.
 */
const SQUIRCLE_RADIUS_SCALE = 1.4
const supportsSquircle =
  typeof window !== 'undefined' &&
  typeof CSS !== 'undefined' &&
  CSS.supports('corner-shape', 'squircle')

/**
 * How far outside the viewport a surface counts as "near": one viewport above and below, half a
 * viewport to the sides. A surface starting further out does not build its backdrop layers and
 * images on load; it builds them once it comes this near, or when the page is idle.
 */
const NEAR_MARGIN = '100% 50%'

function isNearViewport(el: Element) {
  const r = el.getBoundingClientRect()
  if (r.width === 0 && r.height === 0) return null // display: none — keep what it had
  const vh = window.innerHeight || 0
  const vw = window.innerWidth || 0
  return r.bottom >= -vh && r.top <= 2 * vh && r.right >= -vw / 2 && r.left <= 1.5 * vw
}

/**
 * A surface whose size changes again within this many ms of the last change is resizing
 * continuously (an accordion opening, a window being dragged): its images follow once it has
 * been still this long, instead of rendering a map per intermediate size.
 */
const RESIZE_SETTLE_MS = 140

/** One IntersectionObserver per margin for every surface, rather than one each. */
function sharedObserver(rootMargin: string) {
  const listeners = new WeakMap<Element, (inRange: boolean) => void>()
  let observer: IntersectionObserver | null = null
  return (el: Element, onChange: (inRange: boolean) => void) => {
    if (typeof IntersectionObserver === 'undefined') return () => {}
    observer ??= new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // A surface that went display: none keeps what it had: it costs nothing while
          // hidden, and a popup that reopens should refract on its first frame, as it always has.
          const r = entry.boundingClientRect
          if (r.width === 0 && r.height === 0) continue
          listeners.get(entry.target)?.(entry.isIntersecting)
        }
      },
      { rootMargin },
    )
    listeners.set(el, onChange)
    observer.observe(el)
    return () => {
      listeners.delete(el)
      observer?.unobserve(el)
    }
  }
}
const whenIdle = (fn: () => void): number =>
  typeof requestIdleCallback === 'function'
    ? requestIdleCallback(fn, { timeout: 2000 })
    : (setTimeout(fn, 200) as unknown as number)
const cancelIdle = (id: number) => {
  if (typeof cancelIdleCallback === 'function') cancelIdleCallback(id)
  else clearTimeout(id)
}
const observeNear = sharedObserver(NEAR_MARGIN)

/**
 * Refraction magnitude along the bezel, indexed by normalized depth from the
 * outer edge (0 = edge, 1 = inner end of the bezel). The physical profiles
 * model a glass slab whose top surface follows a height function h(t): the
 * surface slope gives the incident angle, Snell's law (n = 1.5) the bend, and
 * the remaining glass depth the lateral shift — giving the sharp peak at the
 * rim and smooth falloff of real thick glass. 'rim' is the cheap stylized
 * falloff kept for comparison.
 */
const LUT_SIZE = 128
interface SurfaceLUTs {
  /** Refraction displacement magnitude, normalized to [0, 1]. */
  mag: Float32Array
  /** Surface slope dh/dd × thickness — drives the 3D normal for lighting. */
  slope: Float32Array
}
const lutCache = new Map<GlassProfile, SurfaceLUTs>()

function surfaceLUTs(profile: GlassProfile): SurfaceLUTs {
  const cached = lutCache.get(profile)
  if (cached) return cached

  const mag = new Float32Array(LUT_SIZE)
  const slope = new Float32Array(LUT_SIZE)
  const n = 1.5 // refractive index of glass
  const T = 0.6 // slab thickness relative to bezel width
  const h =
    profile === 'squircle'
      ? (t: number) => Math.pow(1 - Math.pow(1 - t, 4), 0.25)
      : profile === 'convex'
        ? (t: number) => Math.sqrt(1 - (1 - t) * (1 - t))
        : (t: number) => 1 - (1 - t) * (1 - t) // 'rim' pseudo-height
  const eps = 1 / 1024
  let max = 0
  for (let i = 0; i < LUT_SIZE; i++) {
    const t = Math.max(i / (LUT_SIZE - 1), eps)
    const hi = Math.min(t + eps, 1)
    const lo = Math.max(t - eps, 0)
    slope[i] = ((h(hi) - h(lo)) / (hi - lo)) * T
    if (profile === 'rim') {
      mag[i] = (1 - t) * (1 - t)
    } else {
      const thetaI = Math.atan(Math.abs(slope[i]))
      const delta = thetaI - Math.asin(Math.sin(thetaI) / n)
      mag[i] = h(t) * T * Math.tan(delta)
      max = Math.max(max, mag[i])
    }
  }
  if (max > 0) for (let i = 0; i < LUT_SIZE; i++) mag[i] /= max
  const luts = { mag, slope }
  lutCache.set(profile, luts)
  return luts
}

/**
 * Rim lighting is derived from the surface normal: a directional light from
 * above and its counterpart from below catch the top and bottom arcs — a
 * straight edge lights evenly along its whole run — while the left/right
 * flanks keep a crisp dark line. What keeps this from reading as a bevelled
 * button is the shaping: the highlight lives in a ~1pt line hugging the
 * boundary plus a few px of glow, and the shade in a single device pixel,
 * not wide bands across the bezel.
 * (The earlier positional-azimuth model lit straight edges unevenly, which is
 * the single most visible tell against real glass.)
 */
const LIGHT_SPREAD = 1.08 // radians off vertical the top/bottom highlight reaches
const DIFFUSE_SPREAD = LIGHT_SPREAD * 0.65
/** CSS px: depth of the solid highlight line — the system's is about 1pt. */
const HIGHLIGHT_DEPTH = 1
/** CSS px: how far the glow under the highlight reaches, at most. */
const GLOW_REACH = 7
/** Glow opacity just under the rim, classic. Kept low: the rim is light, not a stroke. */
const CLASSIC_GLOW = 0.32
/**
 * Soft rim (classic). The first versions drew a solid ~1px white line, which read as
 * a hard border. The rim is now a luminous falloff: brightest right at the edge and
 * fading smoothly inward over `SOFT_RIM_REACH` px, plus a faint all-round ambient
 * so the whole outline catches a little light, strongest top and bottom.
 */
const SOFT_RIM_REACH = 3.2
const SOFT_RIM_PEAK = 0.62
const AMBIENT_RIM = 0.16
/**
 * Prism's highlight gain, from the glass-type study it is drawn from
 * (titles.html 09): the lit edge runs past full strength and clips, so it
 * reads as a cut edge catching the light rather than a gradient.
 */
const PRISM_HIGHLIGHT = 1.2

/** Room around a tailed surface for its shadow to spread into, px. */
const SHADOW_ROOM = 220

const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)

interface SurfaceField {
  /** Signed distance to the outline, negative inside. */
  sd: number
  nx: number
  ny: number
}

/**
 * Signed distance and outward normal for the surface outline: straight edges
 * joined by superellipse corners, |x|⁴ + |y|⁴ = r⁴ — the curve CSS
 * `corner-shape: squircle` draws, so the refraction map, the baked lighting
 * and the CSS clip agree on one geometry. The corner distance is a
 * first-order estimate (field / |gradient|): exact at the curve, drifting
 * only well inside, where nothing reads absolute distance anymore.
 *
 * `round` swaps in circular corners, for capsules, discs and `corner: 'round'` — see
 * `isCapsule`. Exact distance there, since a circle has one.
 */
function surfaceField(
  px: number,
  py: number,
  bx: number,
  by: number,
  r: number,
  round: boolean,
  out: SurfaceField,
) {
  const qx = Math.abs(px) - bx
  const qy = Math.abs(py) - by
  if (round && qx > 0 && qy > 0) {
    const len = Math.hypot(qx, qy) || 1
    out.sd = len - r
    out.nx = (Math.sign(px) * qx) / len
    out.ny = (Math.sign(py) * qy) / len
  } else if (qx > 0 && qy > 0) {
    const x3 = qx * qx * qx
    const y3 = qy * qy * qy
    const q = Math.pow(qx * x3 + qy * y3, 0.25)
    const len = Math.hypot(x3, y3) || 1
    out.sd = ((q - r) * q * q * q) / len
    out.nx = (Math.sign(px) * x3) / len
    out.ny = (Math.sign(py) * y3) / len
  } else {
    const ox = Math.max(qx, 0)
    const oy = Math.max(qy, 0)
    out.sd = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r
    if (qx > qy) {
      out.nx = Math.sign(px)
      out.ny = 0
    } else {
      out.nx = 0
      out.ny = Math.sign(py)
    }
  }
}

/**
 * The distance field of the whole outline, sampled at box coordinates (pixels, from the box's
 * top-left). Without a tail the box is the panel. With one, the box is the panel plus the tail
 * area, and the field is the union of the panel and the tail's wedge, so the rim and the
 * refraction go round the tail and across its base as if it had always been one shape.
 * `scale` shrinks the tail's own measures to the resolution being sampled.
 */
interface ResolvedTail {
  tail: GlassTail
  panelW: number
  panelH: number
}

/**
 * The pixels of one row that lie deep inside a tail-less outline: at least `margin` past where
 * the corners end, on both axes. There `surfaceField` takes its straight-edge branch,
 * sd = max(qx, qy) − r ≤ −(margin + r), so neither the displacement (which stops at the bezel)
 * nor the rim and its glow reach them — the image there is constant, and the per-pixel field
 * call can be skipped with byte-identical output. Most of a card or a sheet is this interior.
 *
 * `w`, `h`, `radius` and `margin` are in field units, `k` pixels per unit; `y` is the row.
 * Returns the inclusive pixel range [x0, x1], or null when the row has none. One pixel is
 * given back on each side, so rounding can only ever skip less.
 */
function interiorSpan(
  w: number,
  h: number,
  radius: number,
  margin: number,
  k: number,
  y: number,
): [number, number] | null {
  const r = Math.min(radius, w / 2, h / 2)
  const bx = w / 2 - r - margin
  const by = h / 2 - r - margin
  if (bx <= 0 || by <= 0) return null
  const yc = (y + 0.5) / k
  if (Math.abs(yc - h / 2) > by - 1 / k) return null
  const x0 = Math.ceil((w / 2 - bx) * k - 0.5) + 1
  const x1 = Math.floor((w / 2 + bx) * k - 0.5) - 1
  return x0 <= x1 ? [x0, x1] : null
}

function makeFieldFn(
  w: number,
  h: number,
  radius: number,
  round: boolean,
  resolved: ResolvedTail | null,
  scale: number,
) {
  if (!resolved) {
    const r = Math.min(radius, w / 2, h / 2)
    const bx = w / 2 - r
    const by = h / 2 - r
    return (x: number, y: number, out: SurfaceField) =>
      surfaceField(x - w / 2, y - h / 2, bx, by, r, round, out)
  }
  const { tail, panelW, panelH } = resolved
  const ext = tailExtents(tail)
  const pw = panelW * scale
  const ph = panelH * scale
  const r = Math.min(radius, pw / 2, ph / 2)
  const bx = pw / 2 - r
  const by = ph / 2 - r
  const cx = ext.left * scale + pw / 2
  const cy = ext.top * scale + ph / 2
  const scaled: GlassTail = {
    ...tail,
    offset: tail.offset * scale,
    width: tail.width * scale,
    height: tail.height * scale,
    tip: (tail.tip ?? 3.4) * scale,
  }
  const wedge = tailPolygon(pw, ph, scaled)
  const wf: PolygonField = { sd: 0, nx: 0, ny: 0 }
  return (x: number, y: number, out: SurfaceField) => {
    surfaceField(x - cx, y - cy, bx, by, r, round, out)
    polygonField(wedge.pts, x, y, wf)
    // Soft union: panel and tail blend over JOIN_SOFTNESS, so the rim and the refraction flow
    // round the joint like the fillet in the outline.
    const a = out.sd
    const b = wf.sd - wedge.tip
    const k = JOIN_SOFTNESS * scale
    const h = Math.max(k - Math.abs(a - b), 0) / k
    const wt = b < a ? 0.5 + 0.5 * Math.min(1, (a - b) / k) : 0.5 - 0.5 * Math.min(1, (b - a) / k)
    const nx = out.nx * (1 - wt) + wf.nx * wt
    const ny = out.ny * (1 - wt) + wf.ny * wt
    const nl = Math.hypot(nx, ny) || 1
    out.sd = Math.min(a, b) - (h * h * k) / 4
    out.nx = nx / nl
    out.ny = ny / nl
  }
}

/**
 * Displacement map for the lens effect, generated per-pixel on a canvas.
 * R encodes horizontal displacement, B vertical; 128 is neutral. A
 * rounded-rect signed distance field gives depth + outward normal per pixel;
 * the LUT above gives the magnitude. Pixels sample toward the center
 * (convex-lens edge magnification) — sampling outward would hit Chromium's
 * backdrop edge-clamp and smear instead of refract.
 *
 * (Canvas instead of an SVG data-URI: feImage rasterizes SVG images with CSS
 * features like mix-blend-mode disabled, which silently corrupts
 * gradient-composited maps.)
 */
/**
 * Maps are cached module-wide: popups remount at identical sizes on every
 * open, so a reopen costs a Map lookup instead of a canvas render. Large
 * displacement maps render at half resolution — displacement vectors are a
 * smooth field, so feImage stretching is invisible, and generation + PNG
 * decode get ~4× cheaper (less pop-in latency). The specular always renders
 * at full resolution: its rim is a ~1px stroke, which is exactly the feature
 * stretching would soften.
 *
 * Bounded LRU: a surface that animates its box (an accordion panel expanding)
 * walks through a distinct size every frame, so an unbounded cache would grow
 * a PNG set per intermediate height and never release them.
 */
const IMAGE_CACHE_MAX = 48
const imageCache = new Map<string, { map: string; specular: string; specularDark: string }>()

function cacheGet(key: string) {
  const hit = imageCache.get(key)
  if (!hit) return undefined
  // Re-insert to mark most-recently-used (Map preserves insertion order).
  imageCache.delete(key)
  imageCache.set(key, hit)
  return hit
}

function cacheSet(key: string, value: { map: string; specular: string; specularDark: string }) {
  imageCache.set(key, value)
  if (imageCache.size > IMAGE_CACHE_MAX) {
    imageCache.delete(imageCache.keys().next().value!)
  }
}

registerStatsProbe(() => {
  let imageBytes = 0
  for (const v of imageCache.values())
    imageBytes += v.map.length + v.specular.length + v.specularDark.length
  return { imageCacheEntries: imageCache.size, imageCacheBytes: imageBytes }
})

function glassImages(
  fullW: number,
  fullH: number,
  fullRadius: number,
  fullBezel: number,
  profile: GlassProfile,
  round: boolean,
  finish: GlassFinish,
  lighting: Pick<GlassLighting, 'lightAngle' | 'edgeShade' | 'hairline'>,
  /** False on a tier with no filter to feed — the frost tier wants the rim alone. */
  needMap: boolean,
  resolvedTail: ResolvedTail | null = null,
) {
  const { lightAngle, edgeShade, hairline: hairlineOpacity } = lighting
  const key =
    `${fullW}x${fullH}r${fullRadius}b${fullBezel}${profile}${round ? 'o' : 's'}` +
    `${finish}a${lightAngle}e${edgeShade}h${hairlineOpacity}` +
    `@${Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)))}${needMap ? '' : 'n'}` +
    (resolvedTail
      ? `t${resolvedTail.tail.side}${resolvedTail.tail.offset}.${resolvedTail.tail.width}.${resolvedTail.tail.height}.${resolvedTail.tail.tip ?? ''}p${resolvedTail.panelW}x${resolvedTail.panelH}`
      : '')
  const cached = cacheGet(key)
  if (cached) {
    glassStats.imageCacheHits++
    return cached
  }
  const t0 = performance.now()

  const scale = fullW * fullH > 32000 ? 0.5 : 1
  const w = Math.ceil(fullW * scale)
  const h = Math.ceil(fullH * scale)
  const radius = fullRadius * scale
  const bezel = fullBezel * scale

  const { mag: lut } = surfaceLUTs(profile)
  const field: SurfaceField = { sd: 0, nx: 0, ny: 0 }
  let mapHref = ''

  if (needMap) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')!
    const image = ctx.createImageData(w, h)
    const data = image.data
    // Neutral everywhere first (128, 128, 128, 255 — no displacement), so the interior the
    // loop skips is already what it would have written.
    new Uint32Array(data.buffer).fill(
      new Uint32Array(new Uint8ClampedArray([128, 128, 128, 255]).buffer)[0],
    )
    const mapField = makeFieldFn(w, h, radius, round, resolvedTail, scale)
    let mapSamples = 0
    for (let y = 0; y < h; y++) {
      const skip = resolvedTail ? null : interiorSpan(w, h, radius, bezel + 1, 1, y)
      for (let x = 0; x < w; x++) {
        if (skip && x === skip[0]) {
          x = skip[1]
          continue
        }
        mapSamples++
        mapField(x + 0.5, y + 0.5, field)
        const depth = -field.sd // distance from the edge, measured inward

        const d = depth / bezel
        const inRim = d < 1 && d >= 0
        const idx = inRim ? Math.min(Math.round(d * (LUT_SIZE - 1)), LUT_SIZE - 1) : 0
        const mag = inRim ? lut[idx] : 0

        const i = (y * w + x) * 4
        data[i] = Math.round(128 - field.nx * mag * 127) // R → x displacement
        data[i + 1] = 128
        data[i + 2] = Math.round(128 - field.ny * mag * 127) // B → y displacement
        data[i + 3] = 255
      }
    }
    ctx.putImageData(image, 0, 0)
    mapHref = canvas.toDataURL()
    glassStats.fieldSamples += mapSamples
  }
  const t1 = performance.now()

  /**
   * Specular overlay, one image per appearance, drawn from the outline's
   * normal and signed distance. Measured off the system's own control center
   * (macOS 26, 2× captures, light and dark):
   *
   * - highlight — a solid white line about 1pt deep on the edges that face
   *   the light, and inside it a glow fading out over about 4pt;
   * - edge line — a crisp dark line one *device* pixel wide, right at the
   *   boundary, wherever the highlight is not: the flanks in classic, the far
   *   edges in prism. Light appearance darkens by about half there, dark
   *   almost to black. Not a soft band: a wide grey falloff is what made the
   *   edge read as a bevel rather than the cut edge of a sheet.
   * - hairline — the same one-device-pixel line all the way round, at its own
   *   opacity; dark on the light appearance, a faint light line on the dark,
   *   where a dark one vanishes into the backdrop.
   *
   * The image is baked at the device pixel ratio (up to 2×) for that reason:
   * at CSS-pixel resolution the narrowest line it can hold is a CSS pixel,
   * which the screen then draws two device pixels wide and soft.
   *
   * Dark appearance dims the highlight and deepens the shade; the two PNGs
   * are swapped by CSS (see glass.css) so the appearance change needs no JS.
   */
  const dpr = Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)))
  const specW = fullW * dpr
  const specH = fullH * dpr
  const specField = makeFieldFn(fullW, fullH, fullRadius, round, resolvedTail, 1)

  const makeSpecCanvas = () => {
    const c = document.createElement('canvas')
    c.width = specW
    c.height = specH
    return c
  }
  const lightCanvas = makeSpecCanvas()
  const darkCanvas = makeSpecCanvas()
  const lightCtx = lightCanvas.getContext('2d')!
  const darkCtx = darkCanvas.getContext('2d')!
  const lightImage = lightCtx.createImageData(specW, specH)
  const darkImage = darkCtx.createImageData(specW, specH)

  const cosLight = Math.cos(LIGHT_SPREAD)
  const cosDiffuse = Math.cos(DIFFUSE_SPREAD)
  // The glow under the highlight: about 4pt on a module the size of the
  // system's, less on a small control so it doesn't fill a button.
  const reach = Math.min(GLOW_REACH, Math.max(2.5, Math.min(fullW, fullH) * 0.075))
  const softReach = Math.min(SOFT_RIM_REACH, Math.max(1.6, Math.min(fullW, fullH) * 0.06))
  // Half a device pixel, in CSS pixels: each sample covers ±px of distance.
  const half = 0.5 / dpr
  const device = 1 / dpr
  /** How much of this sample's pixel lies in the band `[-depth, 0]` of distance. */
  const band = (sd: number, depth: number) =>
    Math.max(0, Math.min(sd + half, 0) - Math.max(sd - half, -depth)) / device

  // The light axis (toward the light) and its perpendicular, from the angle.
  const rad = (lightAngle * Math.PI) / 180
  const lx = Math.sin(rad)
  const ly = -Math.cos(rad)

  const compose = (
    out: Uint8ClampedArray,
    i: number,
    specAmount: number,
    diffuse: number,
    shadeBase: number,
    specScale: number,
    diffuseScale: number,
    shadeStrength: number,
    glint = 0,
  ) => {
    const highlight = sat(specAmount * specScale + diffuse * diffuseScale + glint)
    const shade = sat(shadeBase * shadeStrength)
    const alpha = highlight + shade * (1 - highlight)
    if (alpha <= 0) return
    // Light over a dark rim, unpremultiplied for the PNG encoder. The scale
    // greys the light as well as thinning it, for the dark appearance.
    const value = Math.min((specScale * highlight) / alpha, 1)
    const v = Math.round(value * 255)
    out[i] = v
    out[i + 1] = v
    out[i + 2] = v
    out[i + 3] = Math.round(Math.min(alpha, 1) * 255)
  }

  // Everything lives within a hair of the boundary: past this depth a pixel stays clear.
  const specDepth = Math.max(reach, softReach) + HIGHLIGHT_DEPTH + 1
  let specSamples = 0
  for (let y = 0; y < specH; y++) {
    const skip = resolvedTail ? null : interiorSpan(fullW, fullH, fullRadius, specDepth + 1, dpr, y)
    for (let x = 0; x < specW; x++) {
      if (skip && x === skip[0]) {
        x = skip[1]
        continue
      }
      specSamples++
      specField((x + 0.5) / dpr, (y + 0.5) / dpr, field)
      const sd = field.sd
      if (sd > half || sd < -specDepth) continue

      const i = (y * specW + x) * 4
      const highlightBand = band(sd, HIGHLIGHT_DEPTH)
      const line = band(sd, device)
      // Under the highlight line, fading to nothing over `reach`.
      const inner = -sd - HIGHLIGHT_DEPTH
      const glow = inner <= 0 ? 0 : Math.pow(sat(1 - inner / reach), 2)
      const hairline = line * hairlineOpacity
      const darkShade = Math.min(1, edgeShade * DARK_SHADE)

      if (finish === 'prism') {
        // One key light. The highlight follows how squarely the outward normal
        // faces it; the far edges get the line.
        const lit = field.nx * lx + field.ny * ly
        const facing = sat(lit)
        const away = sat(-lit)
        const specAmount = sat(Math.pow(facing, 1.1) * PRISM_HIGHLIGHT) * highlightBand
        const diffuse = Math.pow(facing, 2) * 0.12 * glow
        const rim = Math.pow(away, 1.2) * line
        // Light appearance: the hairline is dark, merged with the rim.
        // Dark: a dark line on dark glass over a dark backdrop vanishes —
        // the down-right edge and with it the outline disappeared — so there
        // it turns into a faint light line instead.
        compose(
          lightImage.data,
          i,
          specAmount,
          diffuse,
          Math.max(rim * edgeShade, hairline),
          1,
          1,
          1,
        )
        compose(
          darkImage.data,
          i,
          specAmount,
          diffuse,
          rim * darkShade,
          0.9,
          0.6,
          1,
          hairline * 0.75,
        )
        continue
      }

      const vertical = Math.abs(field.nx * lx + field.ny * ly)
      const directional = Math.pow(sat((vertical - cosLight) / (1 - cosLight)), 1.25)
      const diffuseDir = Math.pow(sat((vertical - cosDiffuse) / (1 - cosDiffuse)), 1.25)
      const depthIn = Math.max(0, -sd)
      const rimFall = Math.pow(sat(1 - depthIn / softReach), 2)
      const specAmount = (directional * SOFT_RIM_PEAK + AMBIENT_RIM) * rimFall
      const diffuse = diffuseDir * CLASSIC_GLOW * glow

      // The edge line runs all the way round; the highlight is composited
      // over it, so it shows where the highlight does not — the flanks, and
      // fading in round the corners as the highlight fades out.
      compose(
        lightImage.data,
        i,
        specAmount,
        diffuse,
        Math.max(line * edgeShade, hairline),
        1,
        1,
        1,
      )
      compose(
        darkImage.data,
        i,
        specAmount,
        diffuse,
        line * darkShade,
        0.82,
        0.55,
        1,
        hairline * 0.75,
      )
    }
  }
  lightCtx.putImageData(lightImage, 0, 0)
  darkCtx.putImageData(darkImage, 0, 0)

  const result = {
    map: mapHref,
    specular: lightCanvas.toDataURL(),
    specularDark: darkCanvas.toDataURL(),
  }
  const t2 = performance.now()
  glassStats.fieldSamples += specSamples
  glassStats.images++
  glassStats.mapMs += t1 - t0
  glassStats.specularMs += t2 - t1
  glassStats.imageMs += t2 - t0
  glassStats.lastImageAt = t2
  cacheSet(key, result)
  return result
}

export interface LiquiGlassProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Rendering tier — the perf/quality trade-off, exposed so apps (or their
   * users) can downgrade:
   * - 'auto'  — true refraction where supported, frosted glass elsewhere
   * - 'frost' — always frosted (blur + saturate); no SVG filter, no canvas map
   * - 'clear' — tint and rim only, no backdrop-filter at all (cheapest)
   */
  material?: GlassMaterial
  /** Lens shape of the refracting rim. 'squircle' is the most glass-like. */
  profile?: GlassProfile
  /** Lighting and tone of the surface — see `GlassFinish`. */
  finish?: GlassFinish
  /** Light direction, degrees clockwise from up. Default: the finish's. */
  lightAngle?: number
  /** Shade on the edges facing away from the light, 0–1. Default: the finish's. */
  edgeShade?: number
  /** Outline line opacity, 0–1. Default: the finish's. */
  hairline?: number
  /** Brightness pushed through the glass. Default: the finish's. */
  brightness?: number
  /** Tint opacity at frost 0. Default: the finish's. */
  tintFloor?: number
  /**
   * Corner radius of the glass surface in px.
   *
   * This and the three below are the *geometric* dials: they scale with the
   * surface, so a theme multiplies them (`radiusScale` and friends) rather than
   * replacing them. See `LiquiThemeProvider`.
   */
  radius?: number
  /**
   * The corner's shape. `'squircle'` (the default) is the continuous corner
   * every surface gets: drawn at 1.4× the radius where `corner-shape`
   * renders, so it reads as large as a round one. `'round'` draws a plain
   * circular arc at exactly `radius`, map and lighting included — for the
   * surfaces the system itself draws that way, like the control center's
   * wide slider modules, whose ends are a quarter circle and a short straight
   * run that no squircle fits. A capsule or a disc is round either way.
   */
  corner?: 'squircle' | 'round'
  /** Backdrop blur in px (refraction tier; frost uses 4×). */
  blur?: number
  /** Strength of the edge refraction in px (feDisplacementMap scale). */
  refraction?: number
  /** Width in px of the refracting rim at the edge of the surface. */
  bezel?: number
  /**
   * Chromatic aberration: 0 disables (single displacement pass), >0 splits
   * R/G/B into three displacement passes at ±dispersion relative scale.
   * Costs roughly 3× filter work — keep 0 where perf matters.
   */
  dispersion?: number
  /**
   * Opacity of the normal-lit specular layer (0 disables). Only rendered in
   * the refraction tier; frost/clear keep the cheap inset-shadow shine.
   */
  specular?: number
  /**
   * Material density, 0–1, mirroring Apple's Liquid Glass variants:
   * 0 ≈ "clear" (transparent, for media-rich backdrops with their own
   * dimming), 1 ≈ "regular" (adaptive frosted tint that carries legibility).
   * Interpolates tint opacity and adds up to 14px of blur on top of `blur`.
   */
  frost?: number
  /** Extra saturation pushed through the glass. */
  saturation?: number
  /** Depth level: raises tint opacity + shadow. */
  elevated?: boolean
  /**
   * Classes for the content wrapper that sits above every glass layer.
   *
   * Padding, flex layout and typography belong to the *component* built on the
   * glass, not to the glass — but that wrapper is rendered here, so a consumer
   * styling it from outside would need a descendant selector
   * (`[&>.liqui-glass__content]:…`), which utility classes express badly. This
   * prop hands the wrapper over directly so a registry component can stay pure
   * Tailwind.
   */
  contentClassName?: string
  /**
   * Grow a tail (a popover's pointer) from one edge, as part of the surface's own outline: every
   * layer is clipped to panel + tail, and the refraction and the rim are computed for that
   * shape. Not for the clear tier.
   */
  tail?: GlassTail
}

/**
 * LiquiGlass — the base surface primitive of the liqui component library.
 * Layers: refracting backdrop → tint → specular rim → content.
 */
export const LiquiGlass = React.forwardRef<HTMLDivElement, LiquiGlassProps>(
  function LiquiGlass(props, forwardedRef) {
    // Theme defaults fill in only where the surface said nothing. A component
    // that hardcodes `frost: 0.6` because its design needs it keeps that value
    // under every theme; the theme owns the dials nobody claimed.
    const theme = useGlassTheme()
    const {
      material = theme.material,
      profile = theme.profile,
      finish = theme.finish,
      lightAngle: ownLightAngle,
      edgeShade: ownEdgeShade,
      hairline: ownHairline,
      brightness: ownBrightness,
      tintFloor: ownTintFloor,
      radius: ownRadius = 16,
      corner = 'squircle',
      blur: ownBlur = 2,
      refraction: ownRefraction = 140,
      bezel: ownBezel = 26,
      dispersion = theme.dispersion,
      specular = theme.specular,
      frost = theme.frost,
      saturation = theme.saturation,
      elevated = false,
      className,
      contentClassName,
      tail,
      style,
      children,
      ...rest
    } = props

    // `supportsRefraction` sniffs the UA, so it is false during SSR and true in
    // Chromium — reading it directly at render time would make the server emit
    // the frost tier and the client's first render emit the refract tier, which
    // is a hydration mismatch React explicitly won't patch up. Start every
    // render pass in the tier the server can also produce, then upgrade in a
    // layout effect: that runs after hydration commits but before paint, so
    // there is no visible frost flash. `squircleActive` follows the same
    // pattern: the radius compensation only applies once the client knows
    // corner-shape will actually render, and must not differ from the server
    // markup on the hydration pass.
    const [refractionAllowed, setRefractionAllowed] = React.useState(false)
    const [squircleActive, setSquircleActive] = React.useState(false)
    const [backdropMissing, setBackdropMissing] = React.useState(false)
    // The glass mode: a ThemeProvider's, else a `data-glass` attribute on an ancestor (read
    // once, after mount, for the same hydration reason), else full.
    const contextMode = React.useContext(GlassModeContext)
    const [attributeMode, setAttributeMode] = React.useState<ResolvedGlassMode | null>(null)
    useIsomorphicLayoutEffect(() => {
      if (supportsRefraction) setRefractionAllowed(true)
      if (supportsSquircle) setSquircleActive(true)
      if (!supportsBackdrop) setBackdropMissing(true)
      const attr = localRef.current?.closest('[data-glass]')?.getAttribute('data-glass')
      if (attr) setAttributeMode(resolveGlassMode(attr))
    }, [])
    // With no scope saying otherwise, the system's Reduce Transparency setting decides.
    const reducedTransparency = React.useSyncExternalStore(
      subscribeReducedTransparency,
      reducedTransparencySnapshot,
      () => false,
    )
    const mode: ResolvedGlassMode =
      contextMode ?? attributeMode ?? (reducedTransparency ? 'off' : 'full')

    // Geometry is scaled, not replaced — see theme.tsx. Rounding is not
    // cosmetic: radius and bezel key the displacement-map cache and refraction
    // keys the filter registry, so a multiplier dragged through 0.9137× would
    // otherwise mint a fresh canvas render and a fresh <filter> node per frame.
    // Blur only reaches a CSS string, but is rounded for the same reason in
    // reverse — an unrounded one churns the style attribute every frame.
    // Lighting: the surface's own value, else the theme's, else the finish's.
    // The three baked into the specular are rounded — they key the image
    // cache, and a dragged dial would otherwise mint an image set per frame.
    const finishLighting = FINISH_LIGHTING[finish]
    const lightAngle = Math.round(ownLightAngle ?? theme.lightAngle ?? finishLighting.lightAngle)
    const edgeShade =
      Math.round((ownEdgeShade ?? theme.edgeShade ?? finishLighting.edgeShade) * 100) / 100
    const hairline =
      Math.round((ownHairline ?? theme.hairline ?? finishLighting.hairline) * 100) / 100
    const brightness = ownBrightness ?? theme.brightness ?? finishLighting.brightness
    const tintFloor = ownTintFloor ?? theme.tintFloor ?? finishLighting.tintFloor

    const baseRadius = Math.round(ownRadius * theme.radiusScale)
    const blur = Math.round(ownBlur * theme.blurScale * 100) / 100
    const refraction = Math.round(ownRefraction * theme.refractionScale)
    // A zero-width bezel divides through in the map generator (`depth / bezel`),
    // turning the whole surface into NaN displacement — a fully smeared box.
    const bezel = Math.max(1, Math.round(ownBezel * theme.bezelScale))

    const localRef = React.useRef<HTMLDivElement | null>(null)
    // The size the images and the filter are made for. It follows the element at once, except
    // while the element keeps resizing (see RESIZE_SETTLE_MS): then it waits for it to settle.
    const [size, setSize] = React.useState<{ w: number; h: number } | null>(null)
    // Built: in or near the viewport once (see NEAR_MARGIN), or the page was idle since.
    const [near, setNear] = React.useState(true)

    // Copy refraction, for the browsers that cannot filter the page behind an
    // element: where a `LiquiBackdrop` says what is behind this surface, it
    // refracts a copy of that instead (see backdrop.tsx). Decided in a layout
    // effect like `refractionAllowed`, for the same hydration reason, and only
    // for a surface the box actually contains — a popup portalled out of it
    // is over something else — that is not itself on another surface.
    const backdropHandle = React.useContext(BackdropContext)
    const nested = React.useContext(NestedGlassContext)
    const [copyAllowed, setCopyAllowed] = React.useState(false)
    useIsomorphicLayoutEffect(() => {
      const el = localRef.current
      const box = backdropHandle?.element.current
      setCopyAllowed(!supportsRefraction && !nested && !!el && !!box && box.contains(el))
    }, [backdropHandle, nested])

    // `off` is solid everywhere; `lite` stops at frost (no maps, no SVG filters).
    const tier: 'refract' | 'copy' | 'frost' | 'clear' | 'solid' =
      mode === 'off'
        ? 'solid'
        : material === 'clear'
          ? 'clear'
          : material === 'frost'
            ? 'frost'
            : mode === 'full' && refractionAllowed
              ? 'refract'
              : mode === 'full' && copyAllowed
                ? 'copy'
                : backdropMissing
                  ? 'clear'
                  : 'frost'

    // A capsule or a disc — corners reaching half the short side — is drawn
    // with round corners at exactly half that side. A superellipse cannot
    // close into a semicircle: at that radius it draws a bulging rounded
    // rectangle, which on a pill button or a circular control reads as a
    // mistake rather than as a continuous corner.
    //
    // The test is on the radius as it would be *drawn*: compensated where the
    // squircle renders. A 12px corner on a 27px button is a rounded rectangle
    // as written, but 1.4× takes it past half the height, the browser clamps
    // it, and the squircle comes out as exactly that bulge. Past that point
    // the only honest shape is the capsule it was about to become.
    //
    // The radius published as `--lq-radius` is the one drawn, so what is
    // nested inside can be concentric with it. Known once the surface is
    // measured; until then the declared shape stands.
    // Compared before rounding, so the threshold is the one CSS corners use
    // (see `--lq-corner-k` in glass.css) and a solid button and a glass one of
    // the same size land on the same side of it.
    //
    // `corner: 'round'` opts out of the squircle: no compensation, and the
    // map, the lighting and the clip all take circular corners.
    const drawn =
      squircleActive && corner !== 'round' ? baseRadius * SQUIRCLE_RADIUS_SCALE : baseRadius
    const half = size === null ? Infinity : Math.min(size.w, size.h) / 2
    const capsule = drawn >= half - 0.5
    const radius = capsule ? half : Math.round(drawn)
    const roundCorners = capsule || corner === 'round'

    // The empty dependency array is load-bearing. Without it this runs on every
    // render, and each run detaches the previous handle before attaching the
    // new one — which, when the forwarded ref is a *callback* ref, means calling
    // it with `null` and then with the element again, on every render.
    //
    // Base UI hands exactly such a callback ref to any part that belongs to a
    // composite list (a slider thumb, a tab, a menu item), and its cleanup
    // unregisters the item and schedules a state update. Re-render, detach,
    // unregister, re-render: "Maximum update depth exceeded", from a component
    // that is only sitting there. Base UI 1.7 is where the unregister path
    // started scheduling that update, so that is where this surfaced, but the
    // unstable handle was always the defect.
    //
    // The handle is a getter over a ref that outlives every render, so there is
    // nothing for it to depend on.
    React.useImperativeHandle(forwardedRef, () => localRef.current as HTMLDivElement, [])

    const hasTail = tail !== undefined
    const first = React.useRef(true)
    useIsomorphicLayoutEffect(() => {
      // Measured for the map on the refraction and copy tiers, for the baked
      // rim on frost, and wherever corner-shape renders, for the capsule check
      // above. Only clear glass without a squircle has no use for its size.
      if ((tier === 'clear' && !squircleActive) || !localRef.current) return
      const el = localRef.current
      let live: { w: number; h: number } | null = null
      let lastChange = -Infinity
      let timer: ReturnType<typeof setTimeout> | undefined
      const apply = (w: number, h: number) => {
        glassStats.measures++
        if (!(w > 0 && h > 0) || (live && live.w === w && live.h === h)) return
        const next = { w, h }
        live = next
        const now = performance.now()
        const rapid = now - lastChange < RESIZE_SETTLE_MS
        lastChange = now
        clearTimeout(timer)
        // A tail's outline is also the clip, which must never lag the panel.
        if (rapid && !hasTail) {
          timer = setTimeout(() => {
            glassStats.sizeChanges++
            setSize(live)
          }, RESIZE_SETTLE_MS)
          return
        }
        glassStats.sizeChanges++
        setSize((prev) => (prev && prev.w === w && prev.h === h ? prev : next))
      }
      // Measure synchronously before first paint so the filter is present on
      // the very first frame instead of popping in a few frames later.
      // offsetWidth/contentRect are layout sizes, unaffected by CSS
      // transforms — measuring the bounding rect during the scale(0.85) open
      // animation would bake a permanently undersized map.
      apply(el.offsetWidth, el.offsetHeight)
      // Same layout pass (nothing was written in between), so this costs no second layout.
      // Only on the first measurement: a surface never goes back to unbuilt.
      if (first.current) {
        first.current = false
        if (isNearViewport(el) === false) setNear(false)
      }
      // Border-box (layout) size, like the first measurement above. `contentRect` would
      // exclude the surface's own padding, so a padded button got a displacement map
      // and filter region narrower than itself: the refraction/tone filter then only
      // covered part of the control and left a hard rectangular band on one side.
      // ResizeObserver already delivers at most once per frame; reading offsetWidth there
      // is free (layout is clean at that point), so nothing else is batched.
      const observer = new ResizeObserver(() => {
        apply(el.offsetWidth, el.offsetHeight)
      })
      observer.observe(el)
      return () => {
        clearTimeout(timer)
        observer.disconnect()
      }
    }, [tier, squircleActive, hasTail])

    // A surface that starts far from the viewport builds when it comes near, or when the page
    // is next idle, whichever is first, at transition priority so neither is one long frame.
    // It is a one-shot: built surfaces stay built and stop being observed, because an
    // IntersectionObserver costs every frame of a scroll for every element it watches, and
    // tearing layers down and building them again costs more frames than keeping them.
    // Unmounting releases everything (see retainFilter).
    React.useEffect(() => {
      const el = localRef.current
      if (near || !el) return
      const build = () => React.startTransition(() => setNear(true))
      const stop = observeNear(el, (isNear) => {
        if (isNear) build()
      })
      const idle = whenIdle(build)
      return () => {
        stop()
        cancelIdle(idle)
      }
    }, [near])

    // Where the copy sits: the surface's offset in the backdrop's box, and the
    // box's size, so the copy inside is the box's picture shifted to line up.
    // Measured with bounding rects on purpose, against the handbook's advice:
    // the offset *should* include a transform, because a dragged surface is
    // where the drag put it. (The map still takes layout sizes above.) Scroll
    // is listened for in capture, so a scrolling container between the box
    // and the surface counts; a transform fires nothing, which is what
    // `revision` is for.
    const [copyBox, setCopyBox] = React.useState<{
      x: number
      y: number
      w: number
      h: number
    } | null>(null)
    const revision = backdropHandle?.revision
    useIsomorphicLayoutEffect(() => {
      const el = localRef.current
      const box = backdropHandle?.element.current
      if (tier !== 'copy' || !el || !box) return
      const measure = () => {
        glassStats.copyMeasures++
        const r = el.getBoundingClientRect()
        const b = box.getBoundingClientRect()
        // Against the box's padding edge, which is where an `inset: 0`
        // backdrop is painted — a bordered box is a border's width off
        // otherwise — and at the padding box's size, for the same reason.
        const next = {
          x: Math.round(r.left - b.left - box.clientLeft),
          y: Math.round(r.top - b.top - box.clientTop),
          w: box.clientWidth,
          h: box.clientHeight,
        }
        setCopyBox((prev) =>
          prev && prev.x === next.x && prev.y === next.y && prev.w === next.w && prev.h === next.h
            ? prev
            : next,
        )
      }
      // Scroll and resize fire many times a frame; two rect reads per surface per event added
      // up to real layout work. One measurement per frame is all the copy can use.
      let frame = 0
      const schedule = () => {
        if (frame) return
        frame = requestAnimationFrame(() => {
          frame = 0
          measure()
        })
      }
      measure()
      // Neither observer sees a surface *moved* by a reflow above it — a web
      // font arriving, an image getting its height — while its own size and
      // the box's stay put. The document's height does change then, so the
      // root is watched too, and the two moments that cause most of it are
      // listened for by name.
      const observer = new ResizeObserver(measure)
      observer.observe(box)
      observer.observe(el)
      observer.observe(document.documentElement)
      window.addEventListener('resize', schedule)
      window.addEventListener('load', measure)
      window.addEventListener('scroll', schedule, { capture: true, passive: true })
      let fonts: Promise<unknown> | undefined
      if (typeof document.fonts?.ready?.then === 'function') {
        fonts = document.fonts.ready.then(measure)
      }
      return () => {
        void fonts
        cancelAnimationFrame(frame)
        observer.disconnect()
        window.removeEventListener('resize', schedule)
        window.removeEventListener('load', measure)
        window.removeEventListener('scroll', schedule, true)
      }
    }, [tier, backdropHandle, revision])

    // frost interpolates toward Apple's "regular" variant: more blur + tint.
    const effectiveBlur = Math.round((blur + frost * 14) * 100) / 100

    const filtered = tier === 'refract' || tier === 'copy'
    const measured = size !== null && tier !== 'clear'
    // The images and the filter, the costly part, only once near the viewport. The plain blur
    // layer is always there: tearing it out and putting it back on build cost more frames than
    // it saved (the same DOM as an ungated surface, so scrolling costs the same).
    const onScreen = near
    // The baked rim is a pair of images, not a filter, so every tier but clear
    // wears it — Safari and Firefox included, where it is the one part of the
    // lighting that survives the loss of backdrop-filter.
    const lit = measured && specular > 0
    // Tone response of the material: lift the darkest backdrop tones and roll
    // off the brightest, so refracted content sits in a narrower band and the
    // foreground keeps contrast against it. Clear glass (frost 0) needs the
    // full curve — nothing else quiets the backdrop; heavy frost already
    // carries legibility through blur + tint, so the curve relaxes. Rounded to
    // 3 decimals because these key the filter registry (see the geometry
    // rounding note above).
    // Gentler than the original (180/140): at that strength the lifted blacks and
    // rolled-off whites put a flat grey veil over the glass, which read as hazy and heavy.
    const toneLift = Math.round(70 * (1 - 0.45 * frost)) / 1000
    const toneRoll = Math.round(50 * (1 - 0.45 * frost)) / 1000
    // Filters live in a global, never-unmounted registry so a remounted
    // popup references an already-decoded filter (see filterRegistry.ts).
    // Corners are baked as the browser will clip them: the squircle where it
    // renders, a circle everywhere else.
    const bakeRound = roundCorners || !squircleActive
    const tailSide = tail?.side
    const tailOffset = tail ? Math.round(tail.offset) : 0
    const tailWidth = tail?.width ?? 0
    const tailHeight = tail?.height ?? 0
    const tailTip = tail?.tip
    const resolvedTail = React.useMemo<ResolvedTail | null>(() => {
      if (!tailSide || !size) return null
      // Keep the tail clear of the corners: it never rides up onto a corner's curve.
      const along = tailSide === 'top' || tailSide === 'bottom' ? size.w : size.h
      const lo = Math.min(radius, size.w / 2, size.h / 2) + tailWidth / 2 + JOIN_FILLET
      const offset = along > 2 * lo ? Math.min(along - lo, Math.max(lo, tailOffset)) : along / 2
      return {
        tail: {
          side: tailSide,
          offset: Math.round(offset),
          width: tailWidth,
          height: tailHeight,
          tip: tailTip,
        },
        panelW: size.w,
        panelH: size.h,
      }
    }, [tailSide, tailOffset, tailWidth, tailHeight, tailTip, size, radius])
    const ext = tailExtents(resolvedTail?.tail)
    const boxW = size ? size.w + ext.left + ext.right : 0
    const boxH = size ? size.h + ext.top + ext.bottom : 0
    const images = React.useMemo(() => {
      if (!onScreen || !measured || !(lit || filtered)) return null
      const next = glassImages(
        boxW,
        boxH,
        radius,
        bezel,
        profile,
        bakeRound,
        finish,
        { lightAngle, edgeShade, hairline },
        filtered,
        resolvedTail,
      )
      prewarmImage(next.specular)
      prewarmImage(next.specularDark)
      return next
    }, [
      onScreen,
      measured,
      lit,
      filtered,
      boxW,
      boxH,
      resolvedTail,
      radius,
      bakeRound,
      bezel,
      profile,
      finish,
      lightAngle,
      edgeShade,
      hairline,
    ])

    const glassRefs = React.useMemo(() => {
      if (!images || !filtered) return null
      const { id: filterId, cold } = ensureFilter({
        w: boxW,
        h: boxH,
        mapHref: images.map,
        refraction,
        dispersion,
        toneLift,
        toneRoll,
      })
      return { filterId, cold }
    }, [images, filtered, boxW, boxH, refraction, dispersion, toneLift, toneRoll])

    // The surface holds a reference on its filter while it uses one, so eviction never takes a
    // filter that is on screen, and an unused one can go (see filterRegistry.ts).
    const filterId = glassRefs?.filterId
    React.useEffect(() => {
      if (!filterId) return
      retainFilter(filterId)
      return () => releaseFilter(filterId)
    }, [filterId])

    // The masking fade-in is only for a cold filter (feImage still decoding).
    // It must also be REMOVED after it plays: under keepMounted a closed
    // popup is display:none, and re-display restarts any CSS animation still
    // on the element — which would re-fade refraction on every open.
    const [fadeDone, setFadeDone] = React.useState(false)
    const needsFade = (glassRefs?.cold ?? false) && !fadeDone
    React.useEffect(() => {
      if (!glassRefs?.cold || fadeDone) return
      const timer = setTimeout(() => setFadeDone(true), 250)
      return () => clearTimeout(timer)
    }, [glassRefs?.cold, fadeDone])

    // Blur and refraction live on SEPARATE backdrop layers. While feImage
    // decodes its data URL, Chromium treats the whole
    // `url(#f) blur() saturate()` chain as inert — putting them on one layer
    // makes even the base blur pop in late. Layer A (blur+saturate) never
    // changes after first paint; layer B (displacement only) stacks above it,
    // sampling A's output. The map's neutral center makes B a no-op wherever
    // there's no displacement, so B arriving late just fades refraction in
    // over an already-frosted surface.
    // Brightening what the glass shows makes a clear slab read as lit from
    // within rather than tinted (prism's default; classic leaves it at 1).
    // On the copy tier the copy carries blur, saturation and brightness as a
    // CSS filter of its own, so the layer is only there until the copy is —
    // the frame or two before it is measured and its filter is warm.
    const tone = brightness !== 1 ? ` brightness(${brightness})` : ''
    const copyReady = tier === 'copy' && glassRefs !== null && copyBox !== null
    const backdropFilter =
      tier === 'clear' || tier === 'solid' || copyReady
        ? undefined
        : tier === 'frost' || tier === 'copy'
          ? `blur(${Math.max(effectiveBlur * 2, 10)}px) saturate(${saturation})${tone}`
          : `blur(${effectiveBlur}px) saturate(${saturation})${tone}`
    // The copy is blurred by a CSS filter on a box a little larger than the
    // surface, so the blur at the surface's edge reads the picture past it
    // rather than fading into nothing; the SVG filter, which the browser
    // runs in software, is left with the displacement alone.
    const copyPad = Math.ceil(effectiveBlur * 3) + 2
    const refractFilter =
      tier === 'refract' && glassRefs ? `url(#${glassRefs.filterId})` : undefined
    // frost 0 sits at the floor, frost 1 at full tint. Classic's floor of 0.25
    // reproduces its original `0.25 + 0.75 × frost`; prism's is nearly clear.
    const tintOpacity =
      tier === 'clear' || tier === 'solid' ? 1 : tintFloor + (1 - tintFloor) * frost

    const Root = (rest.role === 'button' ? 'button' : 'div') as React.ElementType
    return (
      <Root
        {...rest}
        type={rest.role === 'button' ? ((rest as { type?: 'button' }).type ?? 'button') : undefined}
        ref={localRef as React.Ref<HTMLElement>}
        className={[
          'liqui-glass',
          `liqui-glass--${tier}`,
          lit ? 'liqui-glass--lit' : '',
          finish === 'prism' ? 'liqui-glass--prism' : '',
          elevated ? 'liqui-glass--elevated' : '',
          resolvedTail ? 'liqui-glass--tail' : '',
          className ?? '',
        ]
          .join(' ')
          .trim()}
        style={{
          ...style,
          // Both inherit, so what is painted inside can follow the surface —
          // see "Continuous corners" in glass.css.
          ['--lq-radius' as string]: `${radius}px`,
          ['--lq-corner' as string]: roundCorners ? 'round' : 'squircle',
          // The same shape as a superellipse exponent, for `lq-nest` to
          // compute with; and the nesting a container above set up is not
          // this surface's to inherit.
          ['--lq-corner-n' as string]: roundCorners ? 1 : 2,
          // Toward the light, for the CSS rim the frost and clear tiers draw.
          ['--lq-light-x' as string]:
            Math.round(Math.sin((lightAngle * Math.PI) / 180) * 100) / 100,
          ['--lq-light-y' as string]:
            Math.round(-Math.cos((lightAngle * Math.PI) / 180) * 100) / 100,
          ['--lq-item-radius' as string]: 'initial',
          ['--lq-item-corner' as string]: 'initial',
          ...(resolvedTail
            ? {
                ['--lq-ext-t' as string]: `${ext.top}px`,
                ['--lq-ext-r' as string]: `${ext.right}px`,
                ['--lq-ext-b' as string]: `${ext.bottom}px`,
                ['--lq-ext-l' as string]: `${ext.left}px`,
                ['--lq-clip' as string]: `path('${outlinePath(resolvedTail.panelW, resolvedTail.panelH, radius, bakeRound, resolvedTail.tail)}')`,
              }
            : {}),
        }}
      >
        {resolvedTail && elevated && (
          // The drop shadow of the whole outline, panel and tail, with the shape itself cut
          // out so it never shows through the glass.
          <svg
            className="liqui-glass__shadow"
            aria-hidden
            width={boxW + 2 * SHADOW_ROOM}
            height={boxH + 2 * SHADOW_ROOM}
            style={{
              left: -ext.left - SHADOW_ROOM,
              top: -ext.top - SHADOW_ROOM,
              clipPath: `path(evenodd, 'M0 0H${boxW + 2 * SHADOW_ROOM}V${boxH + 2 * SHADOW_ROOM}H0Z${outlinePath(resolvedTail.panelW, resolvedTail.panelH, radius, bakeRound, resolvedTail.tail, SHADOW_ROOM)}')`,
            }}
          >
            <path
              className="liqui-glass__shadow-a"
              d={outlinePath(
                resolvedTail.panelW,
                resolvedTail.panelH,
                radius,
                bakeRound,
                resolvedTail.tail,
                SHADOW_ROOM,
              )}
            />
            <path
              className="liqui-glass__shadow-b"
              d={outlinePath(
                resolvedTail.panelW,
                resolvedTail.panelH,
                radius,
                bakeRound,
                resolvedTail.tail,
                SHADOW_ROOM,
              )}
            />
          </svg>
        )}
        {backdropFilter && (
          <span
            className="liqui-glass__backdrop"
            style={{ backdropFilter, WebkitBackdropFilter: backdropFilter }}
          />
        )}
        {refractFilter && (
          <span
            className={
              needsFade ? 'liqui-glass__refract liqui-glass__refract--fade' : 'liqui-glass__refract'
            }
            style={{ backdropFilter: refractFilter, WebkitBackdropFilter: refractFilter }}
          />
        )}
        {copyReady && backdropHandle && (
          // The backdrop again, shifted so the part under this surface is the
          // part that is actually under it, and refracted as this surface's
          // own content. Nested glass in a backdrop would copy the backdrop
          // into itself without end, so the copy is marked as a surface.
          <span className="liqui-glass__copy" aria-hidden>
            <span
              className={
                needsFade
                  ? 'liqui-glass__copy-lens liqui-glass__refract--fade'
                  : 'liqui-glass__copy-lens'
              }
              style={{ filter: `url(#${glassRefs!.filterId})` }}
            >
              <span
                className="liqui-glass__copy-blur"
                style={{
                  left: -copyPad,
                  top: -copyPad,
                  width: size!.w + 2 * copyPad,
                  height: size!.h + 2 * copyPad,
                  filter: `blur(${effectiveBlur}px) saturate(${saturation})${tone}`,
                }}
              >
                <span
                  className="liqui-glass__copy-inner"
                  style={{
                    left: copyPad - copyBox!.x,
                    top: copyPad - copyBox!.y,
                    width: copyBox!.w,
                    height: copyBox!.h,
                  }}
                >
                  <NestedGlassContext.Provider value={true}>
                    {backdropHandle.backdrop}
                  </NestedGlassContext.Provider>
                </span>
              </span>
            </span>
          </span>
        )}
        <span className="liqui-glass__tint" style={{ opacity: tintOpacity }} />
        {images && lit && (
          <>
            {/* One image per appearance; CSS shows the matching one, so a
                light/dark switch changes the lighting without JS. */}
            <span
              className={[
                'liqui-glass__specular liqui-glass__specular--light',
                needsFade ? 'liqui-glass__specular--fade' : '',
              ]
                .join(' ')
                .trim()}
              style={{
                backgroundImage: `url(${images.specular})`,
                opacity: specular,
              }}
            />
            <span
              className={[
                'liqui-glass__specular liqui-glass__specular--dark',
                needsFade ? 'liqui-glass__specular--fade' : '',
              ]
                .join(' ')
                .trim()}
              style={{
                backgroundImage: `url(${images.specularDark})`,
                opacity: specular,
              }}
            />
          </>
        )}
        <span className="liqui-glass__shine" />
        <NestedGlassContext.Provider value={true}>
          <span className={['liqui-glass__content', contentClassName ?? ''].join(' ').trim()}>
            {children}
          </span>
        </NestedGlassContext.Provider>
      </Root>
    )
  },
)
