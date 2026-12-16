import { useEffect, useState } from 'react'
import type { Decorator, Preview } from '@storybook/react-vite'
import { Primary, Subtitle, Title } from '@storybook/addon-docs/blocks'
import { CopySource } from './CopySource'
import { A11yNotes, Description, Props, Stories, Usage } from './DocsBlocks'
import { LocaleSwitch, detectLocale, t } from './i18n'
import { TooltipProvider } from '../src/components/Tooltip'
import {
  ACCENT_NAMES,
  GLASS_MODES,
  ThemeProvider,
  accentStyle,
  isAccentPreset,
  type GlassMode,
} from '../src/theme'
import { LiquiBackdrop } from '../src/vendor/liqui/backdrop'
import '../src/styles/index.css'
import './preview.css'

// The toolbar speaks the docs language; switching it reloads the manager, and so this frame.
const LOCALE = detectLocale()
const tb = (key: string, vars?: Record<string, string>) => t(`toolbar.${key}`, LOCALE, vars)

/** The toolbar's custom accent: a brand colour that is not one of Apple's. */
const BRAND = '#d946ef'

type Globals = Record<string, unknown>

/**
 * A story shown in its own frame on a docs page (overlays that open on load) does not get the
 * toolbar's values from Storybook. They live in the docs page's frame, which is this frame's
 * same-origin parent, so read them there and follow their changes. Anywhere else this returns
 * the story's own globals.
 */
function useFramedGlobals(own: Globals): Globals {
  const [framed, setFramed] = useState<Globals | null>(() => {
    try {
      if (window.parent === window) return null
      const preview = (window.parent as never as { __STORYBOOK_PREVIEW__?: StoreHost })
        .__STORYBOOK_PREVIEW__
      return preview?.storyStoreValue?.userGlobals?.get?.() ?? null
    } catch {
      return null
    }
  })
  const isFramed = framed !== null
  useEffect(() => {
    if (!isFramed) return
    const channel = (window.parent as never as { __STORYBOOK_ADDONS_CHANNEL__?: ChannelLike })
      .__STORYBOOK_ADDONS_CHANNEL__
    const update = (e: { userGlobals?: Globals; globals?: Globals }) =>
      setFramed(e.userGlobals ?? e.globals ?? null)
    channel?.on('globalsUpdated', update)
    return () => channel?.off('globalsUpdated', update)
  }, [isFramed])
  return framed ? { ...own, ...framed } : own
}
interface StoreHost {
  storyStoreValue?: { userGlobals?: { get?: () => Globals } }
}
interface ChannelLike {
  on: (event: string, cb: (e: never) => void) => void
  off: (event: string, cb: (e: never) => void) => void
}

const Stage: Decorator = (Story, context) => {
  const globals = useFramedGlobals(context.globals)
  const theme = String(globals.theme ?? 'light')
  const wallpaper = String(globals.wallpaper ?? 'valley')
  const accent = String(globals.accent ?? 'blue')
  // `system` leaves the ThemeProvider's `glass` unset: the OS's Reduce Transparency decides.
  const glass: GlassMode | undefined =
    globals.glass === 'system'
      ? undefined
      : (GLASS_MODES as readonly string[]).includes(String(globals.glass))
        ? (globals.glass as GlassMode)
        : 'full'
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.dataset.theme = theme
  }, [theme])
  // Accessibility preferences, simulated: the same attributes an app would set from its own
  // settings (see src/styles/a11y.css). The OS settings still apply on top.
  const contrast = String(globals.contrast ?? 'normal')
  const motion = String(globals.motion ?? 'normal')
  useEffect(() => {
    const root = document.documentElement
    if (contrast === 'more') root.dataset.contrast = 'more'
    else delete root.dataset.contrast
    if (motion === 'reduce') root.dataset.motion = 'reduce'
    else delete root.dataset.motion
  }, [contrast, motion])
  useEffect(() => {
    // The accent goes on <html>, so overlays portalled to <body> take it too.
    const root = document.documentElement
    const vars = accent === 'brand' ? accentStyle(BRAND) : {}
    if (accent === 'blue') delete root.dataset.accent
    else root.dataset.accent = isAccentPreset(accent) ? accent : 'custom'
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, String(v))
    return () => {
      for (const k of Object.keys(vars)) root.style.removeProperty(k)
    }
  }, [accent])
  return (
    // The glass mode is a scope like the accent; the appearance is repeated on it so its
    // overlay host follows the toolbar too.
    <ThemeProvider glass={glass} theme={theme === 'dark' ? 'dark' : 'light'}>
      <TooltipProvider>
        <LiquiBackdrop
          className="lg-stage"
          data-wallpaper={wallpaper}
          backdrop={<div className="lg-stage-photo" data-wallpaper={wallpaper} />}
        >
          <div className="lg-stage-frame">
            <Story />
          </div>
        </LiquiBackdrop>
      </TooltipProvider>
    </ThemeProvider>
  )
}

const preview: Preview = {
  // Every component page gets an Autodocs page (props table, stories). The Overview boards are
  // whole-screen compositions, not components: they opt out with `tags: ['!autodocs']`.
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    controls: { expanded: true },
    backgrounds: { disable: true },
    docs: {
      // Stories render inline, so they follow the toolbar like the canvas does.
      canvas: { sourceState: 'hidden' },
      // The default autodocs page plus the copy-paste block (see CopySource.tsx), in the chosen
      // language (see i18n.tsx): the description, the props table and the stories are ours.
      page: () => (
        <>
          <LocaleSwitch />
          <Title />
          <Subtitle />
          <Description />
          <Usage />
          <Primary />
          <Props />
          <Stories />
          <A11yNotes />
          <CopySource />
        </>
      ),
    },
  },
  initialGlobals: {
    // The browser's language, or the one chosen before (see i18n.tsx).
    locale: LOCALE,
    theme: 'light',
    wallpaper: 'valley',
    accent: 'blue',
    glass: 'full',
    contrast: 'normal',
    motion: 'normal',
  },
  globalTypes: {
    locale: {
      description: tb('localeDesc'),
      toolbar: {
        title: tb('locale'),
        icon: 'globe',
        items: [
          { value: 'zh', title: '中文' },
          { value: 'en', title: 'English' },
        ],
        dynamicTitle: true,
      },
    },
    theme: {
      description: tb('themeDesc'),
      toolbar: {
        title: tb('theme'),
        items: [
          { value: 'light', title: tb('light'), icon: 'sun' },
          { value: 'dark', title: tb('dark'), icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
    accent: {
      description: tb('accentDesc'),
      toolbar: {
        title: tb('accent'),
        icon: 'paintbrush',
        items: [
          ...ACCENT_NAMES.map((value) => ({ value, title: value })),
          { value: 'brand', title: tb('custom', { color: BRAND }) },
        ],
        dynamicTitle: true,
      },
    },
    contrast: {
      description: tb('contrastDesc'),
      toolbar: {
        title: tb('contrast'),
        icon: 'contrast',
        items: [
          { value: 'normal', title: tb('contrastNormal') },
          { value: 'more', title: tb('contrastMore') },
        ],
        dynamicTitle: true,
      },
    },
    motion: {
      description: tb('motionDesc'),
      toolbar: {
        title: tb('motion'),
        icon: 'transfer',
        items: [
          { value: 'normal', title: tb('motionNormal') },
          { value: 'reduce', title: tb('motionReduce') },
        ],
        dynamicTitle: true,
      },
    },
    glass: {
      description: tb('glassDesc'),
      toolbar: {
        title: tb('glass'),
        icon: 'lightning',
        items: [
          { value: 'full', title: tb('glassFull') },
          { value: 'lite', title: tb('glassLite') },
          { value: 'off', title: tb('glassOff') },
          { value: 'auto', title: tb('glassAuto') },
          { value: 'system', title: tb('glassSystem') },
        ],
        dynamicTitle: true,
      },
    },
    wallpaper: {
      description: tb('wallpaperDesc'),
      toolbar: {
        title: tb('wallpaper'),
        items: [
          { value: 'valley', title: tb('valley') },
          { value: 'coast', title: tb('coast') },
          { value: 'mesh', title: tb('mesh') },
          { value: 'orbs', title: tb('orbs') },
          { value: 'stripes', title: tb('stripes') },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [Stage],
}

export default preview
