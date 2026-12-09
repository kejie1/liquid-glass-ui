import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  ACCENT_NAMES,
  ACCENT_PRESETS,
  accentStyle,
  isAccentPreset,
  onAccent,
  oklabLightness,
  parseColor,
} from './accent'

describe('accent presets', () => {
  it('has the thirteen Apple system colours, each with a light and a dark value', () => {
    expect(ACCENT_NAMES).toEqual([
      'blue',
      'purple',
      'pink',
      'red',
      'orange',
      'yellow',
      'green',
      'mint',
      'teal',
      'cyan',
      'indigo',
      'brown',
      'graphite',
    ])
    expect(ACCENT_PRESETS.blue).toEqual({ light: '#007aff', dark: '#0a84ff' })
    expect(ACCENT_PRESETS.purple).toEqual({ light: '#af52de', dark: '#bf5af2' })
    for (const name of ACCENT_NAMES) {
      expect(ACCENT_PRESETS[name].light).toMatch(/^#[0-9a-f]{6}$/)
      expect(ACCENT_PRESETS[name].dark).toMatch(/^#[0-9a-f]{6}$/)
      expect(oklabLightness(ACCENT_PRESETS[name].dark)!).toBeGreaterThanOrEqual(
        oklabLightness(ACCENT_PRESETS[name].light)! - 0.02,
      )
    }
  })

  it('the stylesheet carries the same pairs as the JavaScript table', () => {
    const css = readFileSync('src/styles/tokens.css', 'utf8')
    for (const name of ACCENT_NAMES) {
      const m = new RegExp(
        `\\[data-accent='${name}'\\]\\s*\\{\\s*--lg-accent:\\s*(#[0-9a-f]{6});\\s*--lg-accent-dark:\\s*(#[0-9a-f]{6});`,
      ).exec(css)
      expect(m, name).not.toBeNull()
      expect(m![1]).toBe(ACCENT_PRESETS[name].light)
      expect(m![2]).toBe(ACCENT_PRESETS[name].dark)
    }
  })

  it('recognises preset names only', () => {
    expect(isAccentPreset('teal')).toBe(true)
    expect(isAccentPreset('#ff0000')).toBe(false)
    expect(isAccentPreset('toString')).toBe(false)
  })
})

describe('accentStyle', () => {
  it('maps a preset to its Apple pair', () => {
    expect(accentStyle('purple')).toEqual({
      '--lg-accent': '#af52de',
      '--lg-accent-dark': '#bf5af2',
    })
  })

  it('sets a custom colour and lets the CSS derive its dark variant', () => {
    expect(accentStyle('#ff4d00')).toEqual({
      '--lg-accent': '#ff4d00',
      '--lg-accent-dark': 'initial',
    })
  })

  it('takes an explicit dark variant and ink', () => {
    expect(accentStyle('#ff4d00', { dark: '#ff7a3d', on: '#000' })).toEqual({
      '--lg-accent': '#ff4d00',
      '--lg-accent-dark': '#ff7a3d',
      '--lg-accent-on': '#000',
    })
  })
})

describe('colour parsing', () => {
  it('reads hex, rgb, hsl and oklch', () => {
    expect(parseColor('#f00')).toEqual([1, 0, 0])
    expect(parseColor('#ff0000')).toEqual([1, 0, 0])
    expect(parseColor('rgb(255 0 0)')).toEqual([1, 0, 0])
    expect(parseColor('rgba(255, 0, 0, 0.5)')).toEqual([1, 0, 0])
    expect(parseColor('hsl(0 100% 50%)')![0]).toBeCloseTo(1, 3)
    const ok = parseColor('oklch(0.628 0.2577 29.23)')!
    expect(ok[0]).toBeCloseTo(1, 1)
    expect(ok[1]).toBeLessThan(0.1)
    expect(parseColor('rebeccapurple')).toBeNull()
    expect(parseColor('var(--x)')).toBeNull()
  })

  it('lightness is monotonic: black < blue < white', () => {
    expect(oklabLightness('#000')).toBeCloseTo(0, 3)
    expect(oklabLightness('#fff')).toBeCloseTo(1, 3)
    expect(oklabLightness('#007aff')!).toBeGreaterThan(0.5)
    expect(oklabLightness('#007aff')!).toBeLessThan(0.7)
  })
})

describe('ink on the accent', () => {
  it('is white on the colours Apple puts white on, black on yellow', () => {
    for (const name of [
      'blue',
      'purple',
      'pink',
      'red',
      'orange',
      'green',
      'indigo',
      'brown',
    ] as const)
      expect(onAccent(name), name).toBe('#fff')
    expect(onAccent('yellow')).toBe('#000')
    expect(onAccent('yellow', 'dark')).toBe('#000')
  })

  it('follows the colour for any custom value', () => {
    expect(onAccent('#ff4d00')).toBe('#fff')
    expect(onAccent('#9bde3c')).toBe('#000')
    expect(onAccent('#ffffff')).toBe('#000')
    expect(onAccent('#101010')).toBe('#fff')
    expect(onAccent('hsl(52 100% 50%)')).toBe('#000')
  })

  it('cannot tell for a colour it cannot parse (the CSS decides then)', () => {
    expect(onAccent('rebeccapurple')).toBeNull()
  })

  it('uses the same cut as the stylesheet', () => {
    const css = readFileSync('src/styles/tokens.css', 'utf8')
    expect(css).toContain('calc((0.82 - l) * 1000)')
  })
})
