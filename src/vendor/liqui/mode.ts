import { createContext } from 'react'

/**
 * How much of the glass to draw.
 *
 * - `full`: everything — SVG refraction where the browser can (Chromium), blur and tint, the
 *   baked rim. The default.
 * - `lite`: the frost tier everywhere: blur, tint and the baked rim, no displacement maps and no
 *   SVG filters. Still reads as Liquid Glass; far cheaper on the compositor.
 * - `off`: no backdrop-filter at all. Solid, near-opaque materials with the same rim, shadow and
 *   shape — what iOS draws with Reduce Transparency on.
 * - `auto`: `off` when the system asks for reduced transparency, `lite` when the device looks
 *   weak (see `detectGlassMode`), otherwise `full`.
 */
export type GlassMode = 'auto' | 'full' | 'lite' | 'off'
export type ResolvedGlassMode = Exclude<GlassMode, 'auto'>

export const GLASS_MODES: readonly GlassMode[] = ['auto', 'full', 'lite', 'off']

/** The mode of the nearest ThemeProvider that sets one; null when none does. */
export const GlassModeContext = createContext<ResolvedGlassMode | null>(null)

/** What `auto` looks at. Every field is optional: unknown never counts as weak. */
export interface GlassEnvironment {
  /** navigator.hardwareConcurrency (logical cores). */
  cores?: number
  /** navigator.deviceMemory in GB (Chromium only; rounded down, capped at 8). */
  memory?: number
  /** The Save-Data client hint (navigator.connection.saveData). */
  saveData?: boolean
  /** prefers-reduced-transparency: reduce. */
  reducedTransparency?: boolean
  /** Touch only: (pointer: coarse) and no (any-pointer: fine). */
  touchOnly?: boolean
  /** The screen's short side is at most 480 CSS px. */
  smallScreen?: boolean
}

const query = (q: string) =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(q).matches
    : false

export const REDUCED_TRANSPARENCY_QUERY = '(prefers-reduced-transparency: reduce)'

/**
 * Whether the system asks for reduced transparency, as an external store: one media query
 * list shared by every surface rather than one listener each. Without a `glass` scope, this
 * alone decides between `full` and `off`; the weak-device heuristic is `auto`'s, opt-in.
 */
const rtListeners = new Set<() => void>()
let rtList: MediaQueryList | null = null
const rtChanged = () => rtListeners.forEach((fn) => fn())
export function subscribeReducedTransparency(onChange: () => void) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
  if (!rtList) {
    rtList = window.matchMedia(REDUCED_TRANSPARENCY_QUERY)
    rtList.addEventListener?.('change', rtChanged)
  }
  rtListeners.add(onChange)
  return () => {
    rtListeners.delete(onChange)
    if (rtListeners.size === 0 && rtList) {
      rtList.removeEventListener?.('change', rtChanged)
      rtList = null
    }
  }
}
export const reducedTransparencySnapshot = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia(REDUCED_TRANSPARENCY_QUERY).matches

/** Reads the environment from the browser (empty on the server). */
export function readGlassEnvironment(): GlassEnvironment {
  if (typeof navigator === 'undefined') return {}
  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean }
  }
  const screenSide =
    typeof screen !== 'undefined'
      ? Math.min(screen.width || Infinity, screen.height || Infinity)
      : Infinity
  return {
    cores: nav.hardwareConcurrency || undefined,
    memory: nav.deviceMemory || undefined,
    saveData: nav.connection?.saveData === true,
    reducedTransparency: query(REDUCED_TRANSPARENCY_QUERY),
    touchOnly: query('(pointer: coarse)') && !query('(any-pointer: fine)'),
    smallScreen: screenSide <= 480,
  }
}

/**
 * The `auto` heuristic. Deliberately conservative — a wrong `lite` costs looks on a capable
 * phone, a wrong `full` only costs frames on a weak one, and most weak devices give at least
 * two signals:
 *
 * 1. Reduced transparency requested → `off`.
 * 2. Save-Data on → `lite`.
 * 3. At most 2 cores or at most 2 GB → `lite`.
 * 4. At most 4 cores, and either at most 4 GB or a small touch-only screen → `lite`.
 * 5. Otherwise `full`. Missing values (Safari and Firefox expose no deviceMemory) never count.
 */
export function detectGlassMode(env: GlassEnvironment = readGlassEnvironment()): ResolvedGlassMode {
  const { cores, memory, saveData, reducedTransparency, touchOnly, smallScreen } = env
  if (reducedTransparency) return 'off'
  if (saveData) return 'lite'
  if ((cores !== undefined && cores <= 2) || (memory !== undefined && memory <= 2)) return 'lite'
  if (cores !== undefined && cores <= 4) {
    if (memory !== undefined && memory <= 4) return 'lite'
    if (touchOnly && smallScreen) return 'lite'
  }
  return 'full'
}

/** A mode as written (an attribute, a prop) to the one to draw; unknown values are `full`. */
export function resolveGlassMode(
  mode: string | null | undefined,
  env?: GlassEnvironment,
): ResolvedGlassMode {
  if (mode === 'full' || mode === 'lite' || mode === 'off') return mode
  if (mode === 'auto') return detectGlassMode(env)
  return 'full'
}
