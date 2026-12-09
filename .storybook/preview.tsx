import { useEffect } from 'react'
import type { Decorator, Preview } from '@storybook/react-vite'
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

/** The toolbar's custom accent: a brand colour that is not one of Apple's. */
const BRAND = '#d946ef'

const Stage: Decorator = (Story, context) => {
  const theme = String(context.globals.theme ?? 'light')
  const wallpaper = String(context.globals.wallpaper ?? 'valley')
  const accent = String(context.globals.accent ?? 'blue')
  const glass = (GLASS_MODES as readonly string[]).includes(String(context.globals.glass))
    ? (context.globals.glass as GlassMode)
    : 'full'
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.dataset.theme = theme
  }, [theme])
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
  parameters: {
    layout: 'fullscreen',
    controls: { expanded: true },
    backgrounds: { disable: true },
  },
  initialGlobals: {
    theme: 'light',
    wallpaper: 'valley',
    accent: 'blue',
    glass: 'full',
  },
  globalTypes: {
    theme: {
      description: 'Light or dark Liquid Glass',
      toolbar: {
        title: 'Theme',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
    accent: {
      description: 'Accent (tint) colour',
      toolbar: {
        title: 'Accent',
        icon: 'paintbrush',
        items: [
          ...ACCENT_NAMES.map((value) => ({ value, title: value })),
          { value: 'brand', title: `custom ${BRAND}` },
        ],
        dynamicTitle: true,
      },
    },
    glass: {
      description: 'Glass performance mode (ThemeProvider glass)',
      toolbar: {
        title: 'Glass',
        icon: 'lightning',
        items: [
          { value: 'full', title: 'Full (refraction)' },
          { value: 'lite', title: 'Lite (frost)' },
          { value: 'off', title: 'Off (solid)' },
          { value: 'auto', title: 'Auto (device)' },
        ],
        dynamicTitle: true,
      },
    },
    wallpaper: {
      description: 'Background behind the glass',
      toolbar: {
        title: 'Wallpaper',
        items: [
          { value: 'valley', title: 'Yosemite' },
          { value: 'coast', title: 'Coast' },
          { value: 'mesh', title: 'Mesh' },
          { value: 'stripes', title: 'Stripes' },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [Stage],
}

export default preview
