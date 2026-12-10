'use client'
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type HTMLAttributes,
} from 'react'
import { cn } from '../lib/cn'
import { useIsomorphicLayoutEffect } from '../lib/use-isomorphic-layout-effect'
import { accentStyle, isAccentPreset, type AccentColor } from './accent'
import { GlassModeContext } from '../vendor/liqui/modeContext'
import {
  REDUCED_TRANSPARENCY_QUERY,
  resolveGlassMode,
  type GlassMode,
  type ResolvedGlassMode,
} from '../vendor/liqui/mode'

export type ThemeMode = 'light' | 'dark' | 'system'

/** The accent a scope sets, as the attributes and inline style that carry it. */
interface AccentScope {
  accent: AccentColor
  data: string
  style: CSSProperties | undefined
}

interface ThemeContextValue {
  accent: AccentScope | undefined
  /** The appearance this scope sets, once `system` is resolved (undefined: inherited). */
  theme: 'light' | 'dark' | undefined
  tintSwitch: boolean
  /** Where this scope's overlays (menus, popovers, dialogs, tooltips) are rendered. */
  container: HTMLElement | null
}

const ThemeContext = createContext<ThemeContextValue>({
  accent: undefined,
  theme: undefined,
  tintSwitch: false,
  container: null,
})

/** The accent and appearance of the nearest ThemeProvider. */
export function useTheme() {
  const { accent, theme } = useContext(ThemeContext)
  return { accent: accent?.accent, theme }
}

/**
 * Where overlays render. Radix portals to <body>, outside the provider's wrapper, so an
 * overlay would lose the accent; inside a ThemeProvider they go to a host that carries the same
 * scope. `undefined` (no provider) is Radix's default, the body.
 */
export function usePortalContainer(): HTMLElement | undefined {
  return useContext(ThemeContext).container ?? undefined
}

const DARK_QUERY = '(prefers-color-scheme: dark)'

function subscribeSystem(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const mq = window.matchMedia(DARK_QUERY)
  mq.addEventListener?.('change', onChange)
  return () => mq.removeEventListener?.('change', onChange)
}
const systemDark = () =>
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(DARK_QUERY).matches

/** Is the operating system in dark mode? (False on the server.) */
export function useSystemDark() {
  return useSyncExternalStore(subscribeSystem, systemDark, () => false)
}

/** The environment `auto` reads can change at runtime; these are the parts that say so. */
const GLASS_QUERIES = [REDUCED_TRANSPARENCY_QUERY, '(pointer: coarse)', '(any-pointer: fine)']

function subscribeGlass(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const lists = GLASS_QUERIES.map((q) => window.matchMedia(q))
  for (const mq of lists) mq.addEventListener?.('change', onChange)
  const nav = navigator as Navigator & { connection?: EventTarget }
  nav.connection?.addEventListener?.('change', onChange)
  return () => {
    for (const mq of lists) mq.removeEventListener?.('change', onChange)
    nav.connection?.removeEventListener?.('change', onChange)
  }
}
const noSubscribe = () => () => {}

/**
 * The glass mode a `glass` prop asks for, resolved. `auto` is decided on the client and
 * follows the system (reduced transparency, Save-Data); the server renders `full`, the same
 * markup as without the prop, and the client settles after hydration.
 */
function useResolvedGlass(glass: GlassMode | undefined): ResolvedGlassMode | undefined {
  const resolved = useSyncExternalStore(
    glass === 'auto' ? subscribeGlass : noSubscribe,
    () => (glass === undefined ? 'full' : resolveGlassMode(glass)),
    () => (glass === undefined || glass === 'auto' ? 'full' : resolveGlassMode(glass)),
  )
  return glass === undefined ? undefined : resolved
}

/** The glass mode in effect here: the nearest ThemeProvider's `glass`, else `full`. */
export function useGlassMode(): ResolvedGlassMode {
  return useContext(GlassModeContext) ?? 'full'
}

export interface ThemeProviderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
  /** A preset name (`'purple'`) or any CSS colour. Unset keeps the accent of the parent scope. */
  accent?: AccentColor
  /** The dark-mode variant of a custom accent colour; derived (brighter) when omitted. */
  accentDark?: string
  /** Force the ink on the accent instead of choosing black or white by contrast. */
  accentOn?: string
  /** `system` follows the OS. Unset inherits the parent scope's appearance. */
  theme?: ThemeMode
  /** Let switches follow the accent (they are green on iOS). */
  tintSwitch?: boolean
  /**
   * How much of the glass to draw: `full` (refraction), `lite` (blur and tint, no SVG
   * filters), `off` (solid, as with Reduce Transparency), or `auto`, which picks for the
   * device. Unset inherits the parent scope's mode (`full` at the top).
   */
  glass?: GlassMode
}

function accentScope(
  accent: AccentColor,
  accentDark: string | undefined,
  accentOn: string | undefined,
): AccentScope {
  if (isAccentPreset(accent) && !accentDark && !accentOn)
    return { accent, data: accent, style: undefined }
  return { accent, data: 'custom', style: accentStyle(accent, { dark: accentDark, on: accentOn }) }
}

/** The appearance of the nearest ancestor that sets one (a .dark class or a data-theme). */
function detectMode(el: Element | null): 'light' | 'dark' {
  for (let n: Element | null = el; n; n = n.parentElement) {
    const t = n.getAttribute('data-theme')
    if (t === 'dark' || t === 'light') return t
    if (n.classList.contains('dark')) return 'dark'
  }
  return 'light'
}

/**
 * Scopes an accent colour (and, if asked, the appearance) to its subtree, like iOS's app tint.
 * Scopes nest: the innermost one wins, and anything it leaves unset it inherits.
 *
 *   <ThemeProvider accent="purple" theme="system">...</ThemeProvider>
 *   <ThemeProvider accent="#ff4d00">...</ThemeProvider>
 *
 * It renders a `display: contents` wrapper, so it takes no box of its own.
 */
export const ThemeProvider = forwardRef<HTMLDivElement, ThemeProviderProps>(function ThemeProvider(
  { accent, accentDark, accentOn, theme, tintSwitch, glass, className, style, children, ...rest },
  forwardedRef,
) {
  const parent = useContext(ThemeContext)
  const parentGlass = useContext(GlassModeContext)
  const ownGlass = useResolvedGlass(glass)
  const glassMode = ownGlass ?? parentGlass
  const sysDark = useSystemDark()
  const mode: 'light' | 'dark' | undefined =
    theme === 'system' ? (sysDark ? 'dark' : 'light') : theme
  const ownAccent = useMemo(
    () => (accent ? accentScope(accent, accentDark, accentOn) : undefined),
    [accent, accentDark, accentOn],
  )
  const effective = ownAccent ?? parent.accent
  const tint = tintSwitch ?? parent.tintSwitch
  const [wrapper, setWrapper] = useState<HTMLDivElement | null>(null)
  const [host, setHost] = useState<HTMLElement | null>(null)
  const hostEl = useRef<HTMLElement | null>(null)

  // The overlay host: a body-level element that carries the same scope as the wrapper.
  const wrapperRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (node) {
        const el = document.createElement('div')
        el.className = 'lg-theme lg-theme-host'
        document.body.appendChild(el)
        hostEl.current = el
        setHost(el)
      } else {
        hostEl.current?.remove()
        hostEl.current = null
        setHost(null)
      }
      setWrapper(node)
      if (typeof forwardedRef === 'function') forwardedRef(node)
      else if (forwardedRef) forwardedRef.current = node
    },
    [forwardedRef],
  )

  const effData = effective?.data
  const effStyleKey = JSON.stringify(effective?.style ?? null)
  useIsomorphicLayoutEffect(() => {
    if (!host) return
    const inherited = mode ?? parent.theme ?? detectMode(wrapper?.parentElement ?? null)
    host.setAttribute('data-theme', inherited)
    host.classList.toggle('dark', inherited === 'dark')
    if (effData) host.setAttribute('data-accent', effData)
    else host.removeAttribute('data-accent')
    if (tint) host.setAttribute('data-lg-tint-switch', '')
    else host.removeAttribute('data-lg-tint-switch')
    if (glassMode) host.setAttribute('data-glass', glassMode)
    else host.removeAttribute('data-glass')
    const vars = (JSON.parse(effStyleKey) ?? {}) as Record<string, string>
    for (const [k, v] of Object.entries(vars)) host.style.setProperty(k, v)
    return () => {
      for (const k of Object.keys(vars)) host.style.removeProperty(k)
    }
  }, [host, wrapper, mode, parent.theme, effData, effStyleKey, tint, glassMode])

  const value = useMemo<ThemeContextValue>(
    () => ({
      accent: effective,
      theme: mode ?? parent.theme,
      tintSwitch: tint,
      container: host,
    }),
    [effective, mode, parent.theme, tint, host],
  )

  return (
    <ThemeContext.Provider value={value}>
      <GlassModeContext.Provider value={glassMode}>
        <div
          {...rest}
          data-accent={ownAccent?.data}
          data-theme={mode}
          data-glass={ownGlass}
          data-lg-tint-switch={tintSwitch ? '' : undefined}
          ref={wrapperRef}
          className={cn('lg-theme', mode === 'dark' && 'dark', className)}
          style={{ ...ownAccent?.style, ...style }}
        >
          {children}
        </div>
      </GlassModeContext.Provider>
    </ThemeContext.Provider>
  )
})
