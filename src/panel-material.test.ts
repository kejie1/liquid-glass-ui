// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FROST, PANEL_BLUR, PANEL_SATURATION } from './components/GlassSurface/GlassSurface'

// Floating panels wear the material of a content panel: the glass adds FROST × 14 to the blur it
// is given, so PANEL_BLUR must land on the blur and saturation of .lg-standard (Card).
describe('panel material', () => {
  const css = readFileSync('src/styles/glass.css', 'utf8')
  const standard =
    /\.lg-standard\s*\{[^}]*?\sbackdrop-filter:\s*blur\(([\d.]+)px\)\s*saturate\(([\d.]+)\)/.exec(
      css,
    )
  it('finds the .lg-standard backdrop', () => {
    expect(standard).not.toBeNull()
  })
  it('gives floating panels the blur and saturation of .lg-standard', () => {
    expect(Math.round(PANEL_BLUR + FROST.thick * 14)).toBe(Number(standard![1]))
    expect(PANEL_SATURATION).toBe(Number(standard![2]))
  })
})
