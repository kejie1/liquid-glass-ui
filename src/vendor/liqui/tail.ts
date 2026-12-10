/* A glass surface with a tail (the pointer of a popover) is ONE shape: the rounded panel and the
 * tail are a single outline. This file is that outline's geometry, used three ways by
 * LiquiGlass so they cannot disagree:
 *   - `outlinePath` is the clip-path of every glass layer (blur, refraction, tint, rim, shine);
 *   - `tailPolygon` + `polygonField` give the signed distance the displacement map and the baked
 *     rim are generated from, so the rim and the refraction run on into the tail;
 *   - the same path is the silhouette the drop shadow is cast from.
 *
 * Everything is in "box" coordinates: the origin is the top-left of the panel plus the tail
 * area, i.e. the panel sits at (extents.left, extents.top).
 */

export type TailSide = 'top' | 'right' | 'bottom' | 'left'

export interface GlassTail {
  /** The panel edge the tail grows from. */
  side: TailSide
  /** Distance of the tail's centre from the start of that edge (the left, or the top), px. */
  offset: number
  /** Width of the tail where it meets the panel, px. */
  width: number
  /** How far it reaches out of the panel, px. */
  height: number
  /** Radius of the rounded tip, px. */
  tip?: number
}

export interface Extents {
  top: number
  right: number
  bottom: number
  left: number
}

export const NO_EXTENTS: Extents = { top: 0, right: 0, bottom: 0, left: 0 }

export function tailExtents(tail: GlassTail | null | undefined): Extents {
  if (!tail) return NO_EXTENTS
  return {
    top: tail.side === 'top' ? tail.height : 0,
    right: tail.side === 'right' ? tail.height : 0,
    bottom: tail.side === 'bottom' ? tail.height : 0,
    left: tail.side === 'left' ? tail.height : 0,
  }
}

type Pt = [number, number]

/** The panel in canonical orientation (tail on its top edge) and how that maps to the box. */
function frame(panelW: number, panelH: number, tail: GlassTail) {
  const horizontal = tail.side === 'top' || tail.side === 'bottom'
  const A = horizontal ? panelW : panelH // length of the edge that carries the tail
  const B = horizontal ? panelH : panelW // depth of the panel
  const T = tail.height
  const E = B + T
  const hw = tail.width / 2
  const c = Math.min(A - hw - 1, Math.max(hw + 1, tail.offset))
  const map = (u: number, v: number): Pt => {
    switch (tail.side) {
      case 'top':
        return [u, v]
      case 'bottom':
        return [u, E - v]
      case 'left':
        return [v, u]
      default:
        return [E - v, u]
    }
  }
  // A reflection reverses the winding, so arcs must flip their sweep.
  const mirrored = tail.side === 'bottom' || tail.side === 'left'
  return { A, B, T, E, hw, c, map, mirrored }
}

/** Points on one superellipse (|x|^4+|y|^4=r^4) or circular corner, from `a` to `b` of the arc. */
function corner(cx: number, cy: number, r: number, round: boolean, quadrant: 0 | 1 | 2 | 3) {
  const n = round ? 2 : 4
  const steps = 30
  const out: Pt[] = []
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * (Math.PI / 2)
    const sx = Math.pow(Math.sin(t), 2 / n) * r
    const sy = Math.pow(Math.cos(t), 2 / n) * r
    // quadrant 0: top-right (starts at the top, ends at the right) and so on, clockwise.
    if (quadrant === 0) out.push([cx + sx, cy - sy])
    else if (quadrant === 1) out.push([cx + sy, cy + sx])
    else if (quadrant === 2) out.push([cx - sx, cy + sy])
    else out.push([cx - sy, cy - sx])
  }
  return out
}

/** Radius of the fillet where the tail meets the panel, px (the field's smooth union matches it). */
export const JOIN_FILLET = 4
/** How soft the union of panel and tail is in the distance field, px. */
export const JOIN_SOFTNESS = 4

const f = (n: number) => Math.round(n * 100) / 100

/**
 * The outline as an SVG path (usable in clip-path: path()), panel at (extents.left, extents.top)
 * of the box. `pad` shifts everything, for a drawing that needs room around the shape.
 */
export function outlinePath(
  panelW: number,
  panelH: number,
  radius: number,
  round: boolean,
  tail: GlassTail | null | undefined,
  pad = 0,
) {
  const r = Math.min(radius, panelW / 2, panelH / 2)
  if (!tail) {
    return outlineNoTail(panelW, panelH, r, round, pad)
  }
  const { A, B, T, hw, c, map } = frame(panelW, panelH, tail)
  const P = (p: Pt) => {
    const [x, y] = map(p[0], p[1])
    return `${f(x + pad)} ${f(y + pad)}`
  }
  const cmds: string[] = []
  cmds.push(`M${P([r, T])}`)
  // The tail and its joins are the zero contour of the same field the rim and the refraction
  // are generated from (see tailContour), so the clip never cuts into the rim.
  for (const p of tailContour(A, T, r, tail, c, hw)) cmds.push(`L${P(p)}`)
  cmds.push(`L${P([A - r, T])}`)
  for (const p of corner(A - r, T + r, r, round, 0).slice(1)) cmds.push(`L${P(p)}`)
  cmds.push(`L${P([A, T + B - r])}`)
  for (const p of corner(A - r, T + B - r, r, round, 1).slice(1)) cmds.push(`L${P(p)}`)
  cmds.push(`L${P([r, T + B])}`)
  for (const p of corner(r, T + B - r, r, round, 2).slice(1)) cmds.push(`L${P(p)}`)
  cmds.push(`L${P([0, T + r])}`)
  for (const p of corner(r, T + r, r, round, 3).slice(1)) cmds.push(`L${P(p)}`)
  cmds.push('Z')
  return cmds.join('')
}

/** The wedge in canonical orientation (tail on top, panel below y = T); see tailPolygon. */
function canonicalWedge(T: number, hw: number, c: number, tail: GlassTail) {
  const tip = Math.min(tail.tip ?? 3.4, hw, T)
  const len = Math.hypot(hw, T)
  const apexY = (tip * len) / hw
  const y2 = T + 400
  const spread = (hw * (y2 - apexY)) / T
  const pts: Pt[] = [
    [c, apexY],
    [c - spread, y2],
    [c + spread, y2],
  ]
  return { pts, tip }
}

/**
 * The soft union of the panel's top edge and the tail, in canonical coordinates: the same
 * formula LiquiGlass's field uses (panel distance, wedge distance minus the tip radius, blended
 * over JOIN_SOFTNESS), so the outline drawn here and the rim baked there are one curve.
 */
export function unionField(a: number, b: number, k = JOIN_SOFTNESS) {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - (h * h * k) / 4
}

/**
 * Points along the top of the panel + tail, from just before the left join to just after the
 * right one, where the field is zero. Away from the tail the contour is the edge itself (y = T).
 */
function tailContour(A: number, T: number, r: number, tail: GlassTail, c: number, hw: number) {
  const { pts, tip } = canonicalWedge(T, hw, c, tail)
  const wf: PolygonField = { sd: 0, nx: 0, ny: 0 }
  const field = (u: number, v: number) => {
    polygonField(pts, u, v, wf)
    return unionField(T - v, wf.sd - tip)
  }
  const from = Math.max(r, c - hw - JOIN_SOFTNESS - 2)
  const to = Math.min(A - r, c + hw + JOIN_SOFTNESS + 2)
  const step = 0.25
  const out: Pt[] = []
  for (let u = from; u <= to + 1e-9; u += step) {
    // field(u, -1) > 0 (above everything), field(u, T) <= 0 (on or inside the panel's edge).
    let lo = -1
    let hi = T
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2
      if (field(u, mid) > 0) lo = mid
      else hi = mid
    }
    out.push([u, (lo + hi) / 2])
  }
  return out
}

function outlineNoTail(w: number, h: number, r: number, round: boolean, pad: number) {
  const P = (p: Pt) => `${f(p[0] + pad)} ${f(p[1] + pad)}`
  const cmds: string[] = [`M${P([r, 0])}`, `L${P([w - r, 0])}`]
  for (const p of corner(w - r, r, r, round, 0).slice(1)) cmds.push(`L${P(p)}`)
  cmds.push(`L${P([w, h - r])}`)
  for (const p of corner(w - r, h - r, r, round, 1).slice(1)) cmds.push(`L${P(p)}`)
  cmds.push(`L${P([r, h])}`)
  for (const p of corner(r, h - r, r, round, 2).slice(1)) cmds.push(`L${P(p)}`)
  cmds.push(`L${P([0, r])}`)
  for (const p of corner(r, r, r, round, 3).slice(1)) cmds.push(`L${P(p)}`)
  cmds.push('Z')
  return cmds.join('')
}

/**
 * The tail as a long wedge reaching well into the panel (so there is no edge across its base),
 * shrunk by the tip radius: its distance field minus `tip` is the rounded tail.
 */
export function tailPolygon(panelW: number, panelH: number, tail: GlassTail) {
  const { T, hw, c, map } = frame(panelW, panelH, tail)
  const tip = Math.min(tail.tip ?? 3.4, hw, T)
  const len = Math.hypot(hw, T)
  const apexY = (tip * len) / hw
  const reach = 400
  const spread = (y: number) => (hw * (y - apexY)) / T
  const y2 = T + reach
  const pts: Pt[] = [map(c, apexY), map(c - spread(y2), y2), map(c + spread(y2), y2)]
  return { pts, tip }
}

export interface PolygonField {
  sd: number
  nx: number
  ny: number
}

/**
 * Signed distance (negative inside) and outward normal to a convex polygon. Inside, the edges are
 * blended with a soft minimum of width `soft`, so the crest along the tail's axis is rounded
 * instead of a crease the refraction would show.
 */
export function polygonField(pts: Pt[], x: number, y: number, out: PolygonField, soft = 2.5) {
  const n = pts.length
  let best = Infinity
  let bx = 0
  let by = 0
  let inside = true
  let sign = 0
  const dist: number[] = []
  const nrm: Pt[] = []
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i]
    const [cx, cy] = pts[(i + 1) % n]
    const ex = cx - ax
    const ey = cy - ay
    const t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)))
    const qx = ax + ex * t
    const qy = ay + ey * t
    const d = Math.hypot(x - qx, y - qy)
    dist.push(d)
    nrm.push([x - qx, y - qy])
    if (d < best) {
      best = d
      bx = qx
      by = qy
    }
    const cross = ex * (y - ay) - ey * (x - ax)
    if (cross !== 0) {
      const sg = cross > 0 ? 1 : -1
      if (sign === 0) sign = sg
      else if (sg !== sign) inside = false
    }
  }
  const dx = x - bx
  const dy = y - by
  const len = Math.hypot(dx, dy)
  if (!inside) {
    out.sd = best
    out.nx = len > 1e-6 ? dx / len : 0
    out.ny = len > 1e-6 ? dy / len : -1
    return
  }
  let nx = 0
  let ny = 0
  for (let i = 0; i < n; i++) {
    const w = Math.exp(-(dist[i] - best) / soft)
    const l = Math.hypot(nrm[i][0], nrm[i][1]) || 1
    nx += (w * -nrm[i][0]) / l
    ny += (w * -nrm[i][1]) / l
  }
  // The exact distance (continuous across the edge: a softened distance would jump there and
  // draw a seam inside the tail), and a normal that eases from the nearest edge's, at the
  // boundary, into the soft blend of all of them deeper in.
  out.sd = -best
  const nl = Math.hypot(nx, ny)
  const nearX = len > 1e-6 ? -dx / len : 0
  const nearY = len > 1e-6 ? -dy / len : -1
  const ease = Math.min(1, best / soft)
  const bx2 = nl > 1e-6 ? nx / nl : nearX
  const by2 = nl > 1e-6 ? ny / nl : nearY
  const mx = nearX * (1 - ease) + bx2 * ease
  const my = nearY * (1 - ease) + by2 * ease
  const ml = Math.hypot(mx, my) || 1
  out.nx = mx / ml
  out.ny = my / ml
}
