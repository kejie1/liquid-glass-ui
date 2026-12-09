/**
 * Accent colour, the tint colour of iOS. The CSS (see tokens.css) derives every shade from one
 * custom property, --lg-accent; this file is the JavaScript side: the system-colour presets, a
 * helper that turns any CSS colour into the style that sets it, and the contrast rule the CSS
 * applies, so a test (or a server render) can know which ink a fill takes.
 */
import type { CSSProperties } from 'react'

/** Apple's system colours, as the HIG lists them: the light value and its dark counterpart. */
export const ACCENT_PRESETS = {
  blue: { light: '#007aff', dark: '#0a84ff' },
  purple: { light: '#af52de', dark: '#bf5af2' },
  pink: { light: '#ff2d55', dark: '#ff375f' },
  red: { light: '#ff3b30', dark: '#ff453a' },
  orange: { light: '#ff9500', dark: '#ff9f0a' },
  yellow: { light: '#ffcc00', dark: '#ffd60a' },
  green: { light: '#34c759', dark: '#30d158' },
  mint: { light: '#00c7be', dark: '#63e6e2' },
  teal: { light: '#30b0c7', dark: '#40c8e0' },
  cyan: { light: '#32ade6', dark: '#64d2ff' },
  indigo: { light: '#5856d6', dark: '#5e5ce6' },
  brown: { light: '#a2845e', dark: '#ac8e68' },
  graphite: { light: '#8e8e93', dark: '#98989d' },
} as const

export type AccentPreset = keyof typeof ACCENT_PRESETS

/** The preset names, in the order the HIG lists them after the default. */
export const ACCENT_NAMES = Object.keys(ACCENT_PRESETS) as AccentPreset[]

/** A preset name or any CSS colour (hex, rgb(), hsl(), oklch(), a name, color-mix(), ...). */
export type AccentColor = AccentPreset | (string & {})

export function isAccentPreset(value: unknown): value is AccentPreset {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(ACCENT_PRESETS, value)
}

export interface AccentOptions {
  /**
   * The dark-mode variant of a custom colour. Without it the CSS derives a brighter step, as
   * Apple's dark system colours are.
   */
  dark?: string
  /** Force the ink on the accent (text and icons on a filled control), instead of choosing it. */
  on?: string
}

type Vars = Record<`--lg-${string}`, string>

/**
 * The inline style that sets the accent on any element:
 *
 *   <div style={accentStyle('#ff4d00')}>...</div>
 *   <div style={accentStyle('purple')}>...</div>
 *
 * Everything else (hover, pressed, tints, the focus halo, the dark variant and the ink on the
 * fill) is derived from it by CSS, wherever the element sits.
 */
export function accentStyle(color: AccentColor, options: AccentOptions = {}): CSSProperties {
  const vars: Vars = {} as Vars
  if (isAccentPreset(color)) {
    vars['--lg-accent'] = ACCENT_PRESETS[color].light
    vars['--lg-accent-dark'] = options.dark ?? ACCENT_PRESETS[color].dark
  } else {
    vars['--lg-accent'] = color
    vars['--lg-accent-dark'] = options.dark ?? 'initial'
  }
  if (options.on) vars['--lg-accent-on'] = options.on
  return vars as CSSProperties
}

// ---------------------------------------------------------------------------------------
// Colour parsing and the contrast rule. The CSS decides the ink on an accent fill with
// `oklch(from <accent> clamp(0, (0.82 - l) * 1000, 1) 0 0)`: white unless the fill is light.
// `onAccent` is the same rule in JavaScript.
// ---------------------------------------------------------------------------------------

/** Lightness above which the ink on an accent fill turns black (Apple keeps white up to here). */
export const ON_ACCENT_LIGHTNESS_CUT = 0.82

type RGB = [number, number, number]

const srgbToLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))

function hslToRgb(h: number, s: number, l: number): RGB {
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [f(0), f(8), f(4)]
}

function num(token: string, scale = 1) {
  const t = token.trim()
  return t.endsWith('%') ? (parseFloat(t) / 100) * scale : parseFloat(t)
}

/** sRGB (0..1 per channel) of a hex, rgb(), hsl() or oklch() colour; null for anything else. */
export function parseColor(input: string): RGB | null {
  const s = input.trim().toLowerCase()
  const hex = /^#([0-9a-f]{3,8})$/.exec(s)
  if (hex) {
    let h = hex[1]
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('')
    if (h.length !== 6 && h.length !== 8) return null
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB
  }
  const fn = /^(rgba?|hsla?|oklch)\(([^)]*)\)$/.exec(s)
  if (!fn) return null
  const parts = fn[2]
    .replace(/\s*\/\s*[^,\s]+$/, '')
    .split(/[\s,]+/)
    .filter(Boolean)
  if (parts.length < 3) return null
  if (fn[1].startsWith('rgb')) {
    return parts.slice(0, 3).map((p) => Math.min(1, Math.max(0, num(p, 255) / 255))) as RGB
  }
  if (fn[1].startsWith('hsl')) {
    const h = ((parseFloat(parts[0]) % 360) + 360) % 360
    return hslToRgb(h, num(parts[1]), num(parts[2]))
  }
  // oklch(L C H)
  const L = parts[0].endsWith('%') ? parseFloat(parts[0]) / 100 : parseFloat(parts[0])
  const C = parts[1].endsWith('%') ? (parseFloat(parts[1]) / 100) * 0.4 : parseFloat(parts[1])
  const H = (parseFloat(parts[2]) * Math.PI) / 180
  const a = C * Math.cos(H)
  const b = C * Math.sin(H)
  const l_ = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3)
  const m_ = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3)
  const s_ = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3)
  const lin = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ]
  const gamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)
  return lin.map((v) => Math.min(1, Math.max(0, gamma(Math.min(1, Math.max(0, v)))))) as RGB
}

/** OKLab lightness (0..1) of a colour `parseColor` understands; null otherwise. */
export function oklabLightness(color: string): number | null {
  const rgb = parseColor(color)
  if (!rgb) return null
  const [r, g, b] = rgb.map(srgbToLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
}

/** The ink (white or black) for text and icons on a fill of this colour; null if unparseable. */
export function onAccent(
  color: AccentColor,
  mode: 'light' | 'dark' = 'light',
): '#fff' | '#000' | null {
  const value = isAccentPreset(color) ? ACCENT_PRESETS[color][mode] : color
  const l = oklabLightness(value)
  if (l === null) return null
  return l > ON_ACCENT_LIGHTNESS_CUT ? '#000' : '#fff'
}
