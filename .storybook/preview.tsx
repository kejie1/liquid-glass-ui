import { useEffect } from 'react'
import type { Decorator, Preview } from '@storybook/react-vite'
import { TooltipProvider } from '../src/components/Tooltip'
import { LiquiBackdrop } from '../src/vendor/liqui/backdrop'
import '../src/styles/index.css'
import './preview.css'

const Stage: Decorator = (Story, context) => {
  const theme = String(context.globals.theme ?? 'light')
  const wallpaper = String(context.globals.wallpaper ?? 'valley')
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.dataset.theme = theme
  }, [theme])
  return (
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
