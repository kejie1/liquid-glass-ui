'use client'
/**
 * The docs chrome, built from the library itself: the theme switch is a ToggleGroup, the
 * language switch a DropdownMenu, the search trigger a SearchField-shaped glass capsule and the
 * small search button a glass icon Button. They sit on a plain page, so they draw the lite glass
 * (blur and tint, no SVG refraction): there is nothing behind them worth bending, and the bar is
 * on every page.
 */
import { useSyncExternalStore, type ComponentProps, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { useTheme } from 'next-themes'
import { useI18n } from 'fumadocs-ui/contexts/i18n'
import { useSearchContext } from 'fumadocs-ui/contexts/search'
import { Button } from '@lg/components/Button'
import { GlassSurface } from '@lg/components/GlassSurface'
import { ToggleGroup, ToggleGroupItem } from '@lg/components/ToggleGroup'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@lg/components/DropdownMenu'
import { GlassModeContext } from '@lg/vendor/liqui/modeContext'

const WORDS = {
  en: {
    theme: 'Appearance',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
    search: 'Search docs',
    openSearch: 'Open search',
    language: 'Language',
    chooseLanguage: 'Choose a language',
  },
  zh: {
    theme: '外观',
    light: '亮色',
    dark: '暗色',
    system: '跟随系统',
    search: '搜索文档',
    openSearch: '打开搜索',
    language: '语言',
    chooseLanguage: '选择语言',
  },
} as const

export function useWords() {
  const { locale } = useI18n()
  return WORDS[locale === 'zh' ? 'zh' : 'en']
}

const noop = () => () => {}
export function useMounted() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  )
}

/** Lite glass for chrome on a plain page: frost and rim, no refraction filter. */
export function Lite({ children }: { children: ReactNode }) {
  return <GlassModeContext.Provider value="lite">{children}</GlassModeContext.Provider>
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}
export const SunIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
  </Icon>
)
export const MoonIcon = () => (
  <Icon>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </Icon>
)
const SystemIcon = () => (
  <Icon>
    <rect x="3" y="4" width="18" height="12" rx="2.5" />
    <path d="M8.5 20h7M12 16v4" />
  </Icon>
)
export const GlobeIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z" />
  </Icon>
)
export const SearchIcon = () => (
  <svg viewBox="0 0 20 20" className="lg-search-icon" aria-hidden="true">
    <circle cx="8.6" cy="8.6" r="5.6" fill="none" stroke="currentColor" strokeWidth="1.9" />
    <path d="m12.8 12.8 4 4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
)

/** Light, dark or system, as a ToggleGroup. */
export function ThemeSwitch({ className }: { className?: string; mode?: string }) {
  const { theme, setTheme } = useTheme()
  const mounted = useMounted()
  const w = useWords()
  const change = (next: string) => {
    if (!next) return
    const doc = document as Document & { startViewTransition?: (cb: () => void) => void }
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (doc.startViewTransition && !reduce)
      doc.startViewTransition(() => flushSync(() => setTheme(next)))
    else setTheme(next)
  }
  return (
    <Lite>
      <ToggleGroup
        type="single"
        aria-label={w.theme}
        value={mounted ? (theme ?? 'system') : ''}
        onValueChange={change}
        className={['site-theme-switch', className].filter(Boolean).join(' ')}
        data-theme-toggle=""
      >
        <ToggleGroupItem value="light" aria-label={w.light} title={w.light}>
          <SunIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="dark" aria-label={w.dark} title={w.dark}>
          <MoonIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="system" aria-label={w.system} title={w.system}>
          <SystemIcon />
        </ToggleGroupItem>
      </ToggleGroup>
    </Lite>
  )
}

/** The language switch: a glass icon button and a DropdownMenu of the locales. */
export function LanguageSelect({ className }: ComponentProps<'button'>) {
  const ctx = useI18n()
  const w = useWords()
  return (
    <Lite>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            size="icon-sm"
            aria-label={w.chooseLanguage}
            title={w.language}
            className={['site-chrome-button', className].filter(Boolean).join(' ')}
          >
            <GlobeIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="site-language-menu">
          <DropdownMenuLabel>{w.chooseLanguage}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={ctx.locale}
            onValueChange={(locale) => {
              try {
                localStorage.setItem('lg-docs-locale', locale)
              } catch {
                // Storage can be unavailable (private mode); the switch still works.
              }
              ctx.onChange?.(locale)
            }}
          >
            {ctx.locales?.map((item) => (
              <DropdownMenuRadioItem key={item.locale} value={item.locale} lang={item.locale}>
                {item.name}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </Lite>
  )
}

export function LanguageSelectText(props: ComponentProps<'span'>) {
  const { locales, locale } = useI18n()
  return (
    <span lang={locale} {...props}>
      {locales?.find((item) => item.locale === locale)?.name}
    </span>
  )
}

function useHotKeyLabel() {
  const mounted = useMounted()
  const mac = mounted && /mac|iphone|ipad/i.test(navigator.userAgent)
  return mac ? '⌘ K' : 'Ctrl K'
}

/** The wide search trigger: the SearchField capsule, as a button that opens the dialog. */
export function SearchTriggerFull({
  className,
  hideIfDisabled,
}: {
  className?: string
  hideIfDisabled?: boolean
}) {
  const { enabled, setOpenSearch } = useSearchContext()
  const w = useWords()
  const key = useHotKeyLabel()
  if (hideIfDisabled && !enabled) return null
  return (
    <Lite>
      <GlassSurface
        as="button"
        type="button"
        radius="pill"
        material="regular"
        elevation="none"
        specular="edge"
        interactive
        data-search-full=""
        aria-label={w.openSearch}
        onClick={() => setOpenSearch(true)}
        className={['lg-field lg-search site-search-trigger', className].filter(Boolean).join(' ')}
      >
        <SearchIcon />
        <span className="site-search-placeholder">{w.search}</span>
        <kbd className="site-kbd">{key}</kbd>
      </GlassSurface>
    </Lite>
  )
}

/** The small search trigger (narrow screens): a glass icon Button. */
export function SearchTriggerSm({
  className,
  hideIfDisabled,
}: {
  className?: string
  hideIfDisabled?: boolean
}) {
  const { enabled, setOpenSearch } = useSearchContext()
  const w = useWords()
  if (hideIfDisabled && !enabled) return null
  return (
    <Lite>
      <Button
        size="icon-sm"
        aria-label={w.openSearch}
        data-search=""
        onClick={() => setOpenSearch(true)}
        className={['site-chrome-button', className].filter(Boolean).join(' ')}
      >
        <SearchIcon />
      </Button>
    </Lite>
  )
}
