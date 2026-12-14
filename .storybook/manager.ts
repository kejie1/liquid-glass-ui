import { createElement } from 'react'
import { addons, types, useStorybookState } from 'storybook/manager-api'
import { create } from 'storybook/theming/create'
import ui from '../i18n/ui.json'

// The docs language (see .storybook/i18n.tsx): the URL's `globals=locale:…`, else the saved
// choice, else the browser's. The sidebar labels follow it.
const LOCALE_KEY = 'lg-docs-locale'
function managerLocale(): 'zh' | 'en' {
  const fromUrl = new URLSearchParams(location.search).get('globals')?.match(/locale:(zh|en)/)?.[1]
  if (fromUrl === 'zh' || fromUrl === 'en') return fromUrl
  try {
    const saved = localStorage.getItem(LOCALE_KEY)
    if (saved === 'zh' || saved === 'en') return saved
  } catch {
    // Storage blocked.
  }
  return (navigator.languages?.[0] ?? navigator.language ?? 'en').toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en'
}
const locale = managerLocale()
const labels = ui as Record<string, { zh: string; en: string }>
const label = (name: string) => labels[`sidebar.${name}`]?.[locale] ?? name

const dark = window.matchMedia?.('(prefers-color-scheme: dark)').matches
// Relative to the page, so it works under any base path (e.g. /liquid-glass-ui/).
const brandImage = dark ? './logo-dark.svg' : './logo.svg'

// The docs site (one page per component, install and API) is the home; Storybook lives under it.
const SITE = 'https://kejie1.github.io/liquid-glass-ui'
const DOCS_HOME = `${SITE}/${locale}/docs/`
const COMPONENT_GROUPS = [
  'Controls',
  'Forms',
  'Content',
  'Navigation',
  'Overlays',
  'Status',
  'Layout',
]
const kebab = (name: string) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
/** The docs site page for a story title (`Controls/Button` → its component page). */
const docsPageFor = (title?: string) => {
  const [group, name] = title?.split('/') ?? []
  return group && name && COMPONENT_GROUPS.includes(group)
    ? `${SITE}/${locale}/docs/components/${kebab(name)}/`
    : DOCS_HOME
}

const common = {
  brandTitle: 'Liquid Glass UI',
  brandUrl: DOCS_HOME,
  brandImage,
  brandTarget: '_self',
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
  sidebar: { showRoots: true, renderLabel: (item: { name: string }) => label(item.name) },
  enableShortcuts: true,
})

// A toolbar link back to the docs site: the current component's page, else the docs home.
function DocsSiteLink() {
  const state = useStorybookState()
  const entry = state.storyId ? state.index?.[state.storyId] : undefined
  const title = entry && 'title' in entry ? entry.title : undefined
  return createElement(
    'a',
    {
      href: docsPageFor(title),
      title: labels['manager.docsSiteDesc']?.[locale],
      className: 'lg-docs-site-link',
    },
    `${labels['manager.docsSite']?.[locale] ?? 'Docs site'} ↗`,
  )
}
addons.register('lg-docs-site', () => {
  addons.add('lg-docs-site/link', {
    type: types.TOOL,
    title: labels['manager.docsSite']?.[locale] ?? 'Docs site',
    match: () => true,
    render: DocsSiteLink,
  })
})

// The sidebar is drawn once per language: when the toolbar or a docs page switches it, save the
// choice and draw the manager again (the preview has already switched).
addons.register('lg-docs-locale', (api) => {
  api.on('globalsUpdated', (e: { globals?: { locale?: string } }) => {
    const next = e.globals?.locale
    if ((next !== 'zh' && next !== 'en') || next === locale) return
    try {
      localStorage.setItem(LOCALE_KEY, next)
    } catch {
      // Storage blocked: the URL still carries it.
    }
    const url = new URL(location.href)
    const globals = (url.searchParams.get('globals') ?? '')
      .split(';')
      .filter((g) => g && !g.startsWith('locale:'))
    url.searchParams.set('globals', [...globals, `locale:${next}`].join(';'))
    location.replace(url)
  })
})

// Storybook titles every page "<page> ⋅ Storybook"; keep the page, name the site, and translate
// the guide titles.
const translateTitle = (title: string) =>
  title.replace(/[^/⋅]+/g, (part) => {
    const name = part.trim()
    return name && labels[`sidebar.${name}`] ? part.replace(name, label(name)) : part
  })
const retitle = () => {
  const next = translateTitle(document.title)
    .replace(/\s*⋅\s*Storybook$/, ' ⋅ Liquid Glass UI')
    .replace(/^(.+? \/ )?(.+?) - \2 ⋅/, '$1$2 ⋅')
  if (next !== document.title) document.title = next
}
retitle()
new MutationObserver(retitle).observe(document.querySelector('title') ?? document.head, {
  subtree: true,
  childList: true,
  characterData: true,
})
