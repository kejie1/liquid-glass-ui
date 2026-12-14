// The docs site's language: Chinese or English, never a mix. The toolbar's `locale` global and
// the switch at the top of every docs page set it; it starts from the browser's language and is
// kept in localStorage, so it survives reloads and new visits. Every text lives in i18n/ (out of
// the library build and of Tailwind's scan): ui.json for the docs chrome, components.json,
// a11y.json, stories/zh.json, props/ (read through generated/props, see scripts/props-docs.mjs)
// and guides/en/. The checker (`npm run docs:check`) fails when any of them lacks a language.
import { Fragment, useSyncExternalStore, type ReactNode } from 'react'
import { addons } from 'storybook/preview-api'
import ui from '../i18n/ui.json'

export type Locale = 'zh' | 'en'
export const LOCALES: readonly Locale[] = ['zh', 'en']
export const LOCALE_KEY = 'lg-docs-locale'

const isLocale = (v: unknown): v is Locale => v === 'zh' || v === 'en'

/** The saved choice, else the browser's first language (`zh*` → Chinese, anything else → English). */
export function detectLocale(): Locale {
  try {
    const saved = localStorage.getItem(LOCALE_KEY)
    if (isLocale(saved)) return saved
  } catch {
    // Storage blocked: fall through to the browser language.
  }
  const nav = typeof navigator === 'undefined' ? undefined : navigator
  const first = nav?.languages?.[0] ?? nav?.language ?? 'en'
  return first.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}

let current: Locale = detectLocale()
const listeners = new Set<() => void>()

function apply(next: Locale) {
  try {
    localStorage.setItem(LOCALE_KEY, next)
  } catch {
    // Not persisted; the choice still holds for this page.
  }
  if (typeof document !== 'undefined')
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en'
  if (next === current) return
  current = next
  for (const l of listeners) l()
}

// Follow the global, whoever changes it (the toolbar, this page's switch, the URL).
let subscribed = false
function subscribe() {
  if (subscribed) return
  try {
    const channel = addons.getChannel()
    const follow = (e: {
      globals?: Record<string, unknown>
      userGlobals?: Record<string, unknown>
    }) => {
      const value = e.userGlobals?.locale ?? e.globals?.locale
      if (isLocale(value)) apply(value)
    }
    channel.on('setGlobals', follow)
    channel.on('globalsUpdated', follow)
    subscribed = true
  } catch {
    // No channel yet; the next render tries again.
  }
}
subscribe()

export function getLocale(): Locale {
  return current
}

/** Switch the language: updates the global (and so the toolbar), which saves it. */
export function setLocale(next: Locale) {
  apply(next)
  try {
    addons.getChannel().emit('updateGlobals', { globals: { locale: next } })
  } catch {
    // Outside Storybook: the local state is enough.
  }
}

export function useLocale(): Locale {
  subscribe()
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => current,
    () => current,
  )
}

type UiKey = keyof typeof ui
const table = ui as Record<string, { zh: string; en: string }>

/** A docs text in the given language, with `{name}` placeholders filled in. */
export function t(key: UiKey | string, locale: Locale, vars: Record<string, string | number> = {}) {
  const text = table[key]?.[locale] ?? key
  return text.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m))
}

/**
 * Inline markup for docs texts: `code`, **strong** and [label](href) (links open in the top
 * frame, as Storybook's own do). Anything else is plain text.
 */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g)
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('`') && part.endsWith('`'))
          return <code key={i}>{part.slice(1, -1)}</code>
        if (part.startsWith('**') && part.endsWith('**'))
          return <strong key={i}>{part.slice(2, -2)}</strong>
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        if (link)
          return (
            <a key={i} href={link[2]} target="_top">
              {link[1]}
            </a>
          )
        return <Fragment key={i}>{part}</Fragment>
      })}
    </>
  )
}

/** `t` rendered with `Rich`, in the current language. */
export function T({ k, vars }: { k: UiKey | string; vars?: Record<string, string | number> }) {
  const locale = useLocale()
  return <Rich text={t(k, locale, vars)} />
}

const switchStyle = (active: boolean) => ({
  font: 'inherit',
  fontSize: 13,
  lineHeight: 1.2,
  padding: '5px 12px',
  border: 'none',
  borderRadius: 999,
  background: active ? '#0a6fe0' : 'transparent',
  color: active ? '#fff' : 'inherit',
  cursor: 'pointer',
})

/** 中文 | English, at the top right of every docs page. */
export function LocaleSwitch() {
  const locale = useLocale()
  return (
    <div
      role="group"
      aria-label={t('locale.switch', locale)}
      className="lg-locale-switch"
      style={{
        float: 'right',
        display: 'flex',
        gap: 2,
        padding: 2,
        margin: '4px 0 8px 16px',
        borderRadius: 999,
        border: '1px solid rgba(128,128,128,0.3)',
        position: 'relative',
        zIndex: 1,
      }}
    >
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          lang={l === 'zh' ? 'zh-CN' : 'en'}
          aria-pressed={l === locale}
          style={switchStyle(l === locale)}
          onClick={() => setLocale(l)}
        >
          {l === 'zh' ? '中文' : 'English'}
        </button>
      ))}
    </div>
  )
}

/**
 * A guide page in both languages: the Chinese is written in the page itself (children), the
 * English is i18n/guides/en/<Page>.mdx (passed as `en`). Shows the switch and the current one.
 */
export function Localized({ en, children }: { en: ReactNode; children: ReactNode }) {
  const locale = useLocale()
  return (
    <>
      <LocaleSwitch />
      <div lang={locale === 'zh' ? 'zh-CN' : 'en'}>{locale === 'zh' ? children : en}</div>
    </>
  )
}
