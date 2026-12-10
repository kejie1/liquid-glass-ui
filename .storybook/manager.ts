import { addons } from 'storybook/manager-api'
import { create } from 'storybook/theming/create'

const dark = window.matchMedia?.('(prefers-color-scheme: dark)').matches
// Relative to the page, so it works under any base path (e.g. /liquid-glass-ui/).
const brandImage = dark ? './logo-dark.svg' : './logo.svg'

const common = {
  brandTitle: 'liquid-glass-ui',
  brandUrl: 'https://github.com/kejie1/liquid-glass-ui',
  brandImage,
  brandTarget: '_blank',
  fontBase:
    '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI Variable", "Segoe UI", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
  fontCode: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
  colorSecondary: '#0a84ff',
  barSelectedColor: '#0a84ff',
  appBorderRadius: 12,
  inputBorderRadius: 10,
} as const

const light = create({
  base: 'light',
  ...common,
  appBg: '#f5f5f7',
  appContentBg: '#ffffff',
  barBg: '#ffffff',
  appBorderColor: 'rgba(60,60,67,0.16)',
})

const night = create({
  base: 'dark',
  ...common,
  appBg: '#000000',
  appContentBg: '#1c1c1e',
  barBg: '#1c1c1e',
  appBorderColor: 'rgba(84,84,88,0.5)',
})

addons.setConfig({
  theme: dark ? night : light,
  sidebar: { showRoots: true },
  enableShortcuts: true,
})

// Storybook titles every page "<page> ⋅ Storybook"; keep the page, name the site.
const retitle = () => {
  const next = document.title
    .replace(/\s*⋅\s*Storybook$/, ' ⋅ liquid-glass-ui')
    .replace(/^(.+? \/ )?(.+?) - \2 ⋅/, '$1$2 ⋅')
  if (next !== document.title) document.title = next
}
retitle()
new MutationObserver(retitle).observe(document.querySelector('title') ?? document.head, {
  subtree: true,
  childList: true,
  characterData: true,
})
