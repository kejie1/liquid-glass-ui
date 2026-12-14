'use client'
import {
  Component,
  createContext,
  createElement,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from 'react'
import { useTheme } from 'next-themes'
import { Tab, Tabs } from 'fumadocs-ui/components/tabs'
import { ThemeProvider } from '@lg/theme'
import { TooltipProvider } from '@lg/components/Tooltip'
import { LiquiBackdrop } from '@lg/vendor/liqui/backdrop'
import { storyLoaders } from '@/lib/generated/stories'
import { BASE_PATH } from '@/lib/site'

type Lang = 'en' | 'zh'
const WORDS = {
  en: {
    preview: 'Preview',
    code: 'Code',
    wallpaper: 'Background',
    valley: 'Photo',
    mesh: 'Gradient',
    plain: 'Plain',
    loading: 'Loading…',
    failed: 'This example failed to render.',
  },
  zh: {
    preview: '预览',
    code: '代码',
    wallpaper: '背景',
    valley: '照片',
    mesh: '渐变',
    plain: '纯色',
    loading: '加载中…',
    failed: '这个示例渲染失败。',
  },
} as const
const WALLPAPERS = ['valley', 'mesh', 'plain'] as const
type Wallpaper = (typeof WALLPAPERS)[number]

interface StoryObject {
  args?: Record<string, unknown>
  render?: (args: Record<string, unknown>, context: unknown) => ReactNode
  decorators?: ((story: ComponentType, context: unknown) => ReactNode)[]
  parameters?: Record<string, unknown>
}
interface MetaObject extends StoryObject {
  component?: ComponentType<Record<string, unknown>>
}

interface Prepared {
  meta: MetaObject
  story: StoryObject
  args: Record<string, unknown>
  context: Record<string, unknown>
  decorators: NonNullable<StoryObject['decorators']>
}
const StoryContext = createContext<Prepared | null>(null)
const LevelContext = createContext(0)

/** The story itself: its `render`, or the meta's component with the args. */
function StoryBody() {
  const p = useContext(StoryContext)!
  const render = p.story.render ?? p.meta.render
  if (render) return render(p.args, p.context)
  return p.meta.component ? createElement(p.meta.component, p.args) : null
}
/** What a decorator gets as `Story`: the next level in. */
function Inner() {
  const level = useContext(LevelContext)
  return <Level index={level + 1} />
}
/** Decorators from the outside in (story's first, then the meta's), then the story. */
function Level({ index }: { index: number }) {
  const p = useContext(StoryContext)!
  if (index >= p.decorators.length) return <StoryBody />
  return (
    <LevelContext.Provider value={index}>
      {p.decorators[index](Inner, p.context)}
    </LevelContext.Provider>
  )
}

/** Loads a stories file and prepares one story the way Storybook does (args, context). */
function useStory(file: string, name: string, lang: Lang, theme: string): Prepared | null {
  const [mod, setMod] = useState<Record<string, unknown> | null>(null)
  useEffect(() => {
    let live = true
    storyLoaders[file]?.().then((m) => live && setMod(m))
    return () => {
      live = false
    }
  }, [file])
  return useMemo(() => {
    if (!mod) return null
    const meta = (mod.default ?? {}) as MetaObject
    const story = (mod[name] ?? {}) as StoryObject
    const args = { ...meta.args, ...story.args }
    return {
      meta,
      story,
      args,
      decorators: [...(story.decorators ?? []), ...(meta.decorators ?? [])],
      context: {
        args,
        argTypes: {},
        globals: { locale: lang, theme },
        parameters: { ...meta.parameters, ...story.parameters },
        name,
        id: `${file}--${name}`,
        viewMode: 'docs',
      },
    }
  }, [mod, name, file, lang, theme])
}

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { error: boolean }> {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  render() {
    return this.state.error ? this.props.fallback : this.props.children
  }
}

function WallpaperSwitch({
  lang,
  value,
  onChange,
}: {
  lang: Lang
  value: Wallpaper
  onChange: (v: Wallpaper) => void
}) {
  const w = WORDS[lang]
  return (
    <div
      role="group"
      aria-label={w.wallpaper}
      className="absolute right-2 top-2 z-10 flex gap-1 rounded-lg border bg-fd-background/80 p-0.5 text-xs backdrop-blur"
    >
      {WALLPAPERS.map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className="rounded-md px-2 py-1 text-fd-muted-foreground aria-pressed:bg-fd-accent aria-pressed:text-fd-accent-foreground"
        >
          {w[v]}
        </button>
      ))}
    </div>
  )
}

/** The wallpaper, the library's providers and the story. */
export function StoryStage({
  file,
  story,
  lang,
  wallpaper,
  fill = false,
}: {
  file: string
  story: string
  lang: Lang
  wallpaper: Wallpaper
  fill?: boolean
}) {
  const { resolvedTheme } = useTheme()
  const theme = resolvedTheme === 'dark' ? 'dark' : 'light'
  const prepared = useStory(file, story, lang, theme)
  const w = WORDS[lang]
  return (
    <ThemeProvider theme={theme}>
      <TooltipProvider>
        <LiquiBackdrop
          className="lg-stage"
          style={fill ? { minHeight: '100vh' } : undefined}
          data-wallpaper={wallpaper}
          backdrop={<div className="lg-stage-photo" data-wallpaper={wallpaper} />}
        >
          <div className="lg-stage-frame" style={fill ? { minHeight: '100vh' } : undefined}>
            <Boundary fallback={<p>{w.failed}</p>}>
              {prepared ? (
                <StoryContext.Provider value={prepared}>
                  <Level index={0} />
                </StoryContext.Provider>
              ) : (
                <p className="text-sm text-fd-muted-foreground">{w.loading}</p>
              )}
            </Boundary>
          </div>
        </LiquiBackdrop>
      </TooltipProvider>
    </ThemeProvider>
  )
}

/**
 * Stories that open themselves (an alert shown open, a toast on load) run in a fixed-height
 * frame of their own (/[lang]/preview/...), so they don't cover the docs page or take its focus.
 */
function Frame({
  file,
  story,
  lang,
  height,
  wallpaper,
}: {
  file: string
  story: string
  lang: Lang
  height: number
  wallpaper: Wallpaper
}) {
  const src = `${BASE_PATH}/${lang}/preview/${file}/${story}/?wallpaper=${wallpaper}`
  return (
    <iframe
      src={src}
      title={`${file.split('/')[0]} · ${story}`}
      loading="lazy"
      className="block w-full border-0"
      style={{ height }}
    />
  )
}

function Stage({
  file,
  story,
  lang,
  frame,
}: {
  file: string
  story: string
  lang: Lang
  frame?: number
}) {
  const [wallpaper, setWallpaper] = useState<Wallpaper>('valley')
  return (
    <div
      className="docs-preview not-prose relative overflow-hidden rounded-xl border bg-fd-card"
      data-story={`${file}/${story}`}
    >
      <WallpaperSwitch lang={lang} value={wallpaper} onChange={setWallpaper} />
      {frame ? (
        <Frame file={file} story={story} lang={lang} height={frame} wallpaper={wallpaper} />
      ) : (
        <StoryStage file={file} story={story} lang={lang} wallpaper={wallpaper} />
      )}
    </div>
  )
}

const noSubscribe = () => () => {}

/** The full-window stage inside a preview frame; the wallpaper comes from the URL. */
export function FramedStory({ file, story, lang }: { file: string; story: string; lang: Lang }) {
  // null while prerendering; the query string is only known in the browser.
  const search = useSyncExternalStore(
    noSubscribe,
    () => location.search,
    () => null,
  )
  if (search === null) return null
  const v = new URLSearchParams(search).get('wallpaper')
  const wallpaper = (WALLPAPERS as readonly string[]).includes(v ?? '')
    ? (v as Wallpaper)
    : 'valley'
  return (
    <div className="docs-preview docs-preview-frame" data-story={`${file}/${story}`}>
      <StoryStage file={file} story={story} lang={lang} wallpaper={wallpaper} fill />
    </div>
  )
}

/** Preview / Code tabs: the story rendered live, and its copy-ready source (the MDX child). */
export function ComponentPreview({
  file,
  story,
  lang = 'en',
  frame,
  children,
}: {
  file: string
  story: string
  lang?: Lang
  /** Height of the frame for a story that opens itself. */
  frame?: number
  children: ReactNode
}) {
  const w = WORDS[lang]
  return (
    <Tabs items={[w.preview, w.code]} className="my-6">
      <Tab value={w.preview} className="p-0">
        <Stage file={file} story={story} lang={lang} frame={frame} />
      </Tab>
      <Tab value={w.code} className="[&_figure]:my-0">
        {children}
      </Tab>
    </Tabs>
  )
}
