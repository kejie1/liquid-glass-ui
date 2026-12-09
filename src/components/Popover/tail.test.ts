import { describe, expect, it } from 'vitest'
import {
  outlinePath,
  polygonField,
  tailExtents,
  tailPolygon,
  type PolygonField,
} from '../../vendor/liqui/tail'

const tail = { side: 'top', offset: 80, width: 24, height: 12 } as const

function bounds(d: string) {
  const nums = [...d.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]))
  const xs: number[] = []
  const ys: number[] = []
  // Commands here are M/L/Q/A with absolute coordinates; arcs carry five flag/radius numbers first.
  const tokens = d.match(/[MLQAZ][^MLQAZ]*/g) ?? []
  for (const t of tokens) {
    const n = (t.slice(1).match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
    if (t[0] === 'A') {
      xs.push(n[5])
      ys.push(n[6])
    } else
      for (let i = 0; i + 1 < n.length; i += 2) {
        xs.push(n[i])
        ys.push(n[i + 1])
      }
  }
  void nums
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  }
}

describe('glass tail geometry', () => {
  it('reserves room only on the side the tail grows from', () => {
    expect(tailExtents({ ...tail, side: 'bottom' })).toEqual({
      top: 0,
      right: 0,
      bottom: 12,
      left: 0,
    })
    expect(tailExtents({ ...tail, side: 'left' }).left).toBe(12)
    expect(tailExtents(undefined)).toEqual({ top: 0, right: 0, bottom: 0, left: 0 })
  })

  it.each(['top', 'right', 'bottom', 'left'] as const)(
    'one closed outline for the %s side, panel plus tail',
    (side) => {
      const d = outlinePath(200, 100, 22, false, { ...tail, side })
      expect(d.startsWith('M')).toBe(true)
      expect(d.endsWith('Z')).toBe(true)
      expect((d.match(/M/g) ?? []).length).toBe(1)
      const b = bounds(d)
      const horizontal = side === 'top' || side === 'bottom'
      // The rounded tip stops a little short of the full height, so measure with some slack.
      const w = b.maxX - b.minX
      const h = b.maxY - b.minY
      expect(w).toBeCloseTo(200 + (horizontal ? 0 : 10), -1)
      expect(w).toBeLessThanOrEqual(horizontal ? 200 : 212)
      expect(h).toBeCloseTo(100 + (horizontal ? 10 : 0), -1)
      expect(h).toBeLessThanOrEqual(horizontal ? 112 : 100)
    },
  )

  it('the field is inside the tail and outside beside it', () => {
    const { pts } = tailPolygon(200, 100, tail)
    const out: PolygonField = { sd: 0, nx: 0, ny: 0 }
    // Canonical frame: the tail points up from y = 12 (panel top edge) to the apex near y = 0.
    polygonField(pts, 80, 8, out)
    expect(out.sd).toBeLessThan(0)
    polygonField(pts, 140, 8, out)
    expect(out.sd).toBeGreaterThan(0)
    polygonField(pts, 80, -10, out)
    expect(out.sd).toBeGreaterThan(0)
    expect(out.ny).toBeLessThan(0)
  })
})
