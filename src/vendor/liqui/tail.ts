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
export const JOIN_SOFTNESS = 6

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
  const { A, B, T, hw, c, map, mirrored } = frame(panelW, panelH, tail)
  const tip = Math.min(tail.tip ?? 3.4, hw, T)
  const len = Math.hypot(hw, T)
  const apexY = (tip * len) / hw // shrunk apex: the rounded tip's centre
  const tl: Pt = [c - (tip * T) / len, apexY - (tip * hw) / len]
  const tr: Pt = [c + (tip * T) / len, apexY - (tip * hw) / len]
  const P = (p: Pt) => {
    const [x, y] = map(p[0], p[1])
    return `${f(x + pad)} ${f(y + pad)}`
  }
  const cmds: string[] = []
  const first = [r, T] as Pt
  cmds.push(`M${P(first)}`)
  // The tail flows into the panel through a small fillet on each side, like the field does.
  const fr = Math.min(JOIN_FILLET, hw / 2, len / 3)
  const sx = (tl[0] - (c - hw)) / Math.hypot(tl[0] - (c - hw), tl[1] - T)
  const sy = (tl[1] - T) / Math.hypot(tl[0] - (c - hw), tl[1] - T)
  cmds.push(`L${P([c - hw - fr, T])}`)
  cmds.push(`Q${P([c - hw, T])} ${P([c - hw + sx * fr, T + sy * fr])}`)
  cmds.push(`L${P(tl)}`)
  cmds.push(`A${f(tip)} ${f(tip)} 0 0 ${mirrored ? 0 : 1} ${P(tr)}`)
  cmds.push(`L${P([c + hw - sx * fr, T + sy * fr])}`)
  cmds.push(`Q${P([c + hw, T])} ${P([c + hw + fr, T])}`)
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
  let sum = 0
  let nx = 0
  let ny = 0
  for (let i = 0; i < n; i++) {
    const w = Math.exp(-(dist[i] - best) / soft)
    const l = Math.hypot(nrm[i][0], nrm[i][1]) || 1
    sum += w
    nx += (w * -nrm[i][0]) / l
    ny += (w * -nrm[i][1]) / l
  }
  out.sd = -(best - soft * Math.log(sum))
  const nl = Math.hypot(nx, ny)
  out.nx = nl > 1e-6 ? nx / nl : -dx / (len || 1)
  out.ny = nl > 1e-6 ? ny / nl : -dy / (len || 1)
}
