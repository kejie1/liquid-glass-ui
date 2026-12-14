import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Anchor,
  Canvas,
  DocsContext,
  Markdown,
  PureArgsTable,
  Source,
  Subheading,
  useOf,
} from '@storybook/addon-docs/blocks'
import { LIVE_PAGES } from './arg-docs'
import { Rich, t, useLocale, type Locale } from './i18n'
import a11yNotes from '../i18n/a11y.json'
import components from '../i18n/components.json'
import storiesZh from '../i18n/stories/zh.json'

const CLI = 'npx liquid-glass-elements@latest'
const REGISTRY = 'https://kejie1.github.io/liquid-glass-ui/r'
// GlassSurface is part of the core files (the CLI's `init`, the registry's base item).
const CORE_FOLDER = 'GlassSurface'
// The guides' docs ids (their titles stay as they are; the sidebar translates the labels).
const GUIDE_COPY = './?path=/docs/开始使用-手动安装（复制代码）--docs'
const GUIDE_A11Y = './?path=/docs/开始使用-无障碍--docs'

// Each component folder's public exports, read from its index.ts.
const indexes = import.meta.glob('/src/components/*/index.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

/** One row of a props table, as scripts/props-docs.mjs writes it to generated/props. */
interface PropRow {
  name: string
  origin: 'own' | 'library' | 'dom'
  from?: string
  required: boolean
  type: string
  options?: (string | number)[]
  control?: { type: string }
  default?: string
  en: string
  zh: string
}
interface PropsFile {
  folder: string
  main?: string
  exports: { name: string; rows: PropRow[] }[]
}
const propsFiles = import.meta.glob('/generated/props/*.json', {
  import: 'default',
  eager: true,
}) as Record<string, PropsFile>

/** The value exports of a component folder (types are left out), in source order. */
export function exportsOf(folder: string): string[] {
  const src = indexes[`/src/components/${folder}/index.ts`]
  if (!src) return []
  const names: string[] = []
  for (const m of src.matchAll(/export\s+(type\s+)?\{([^}]*)\}\s+from/g)) {
    if (m[1]) continue
    for (const part of m[2].split(',')) {
      const p = part.trim()
      if (!p || p.startsWith('type ')) continue
      names.push(
        p
          .split(/\s+as\s+/)
          .pop()!
          .trim(),
      )
    }
  }
  return names
}

const folderOf = (fileName: string) => fileName.match(/\/components\/([^/]+)\//)?.[1]
const storyFileOf = (fileName: string) => fileName.match(/([^/]+)\.stories\.tsx$/)?.[1]
/** `DatePicker` → `date-picker`, `OTPField` → `otp-field` (as scripts/lib/names.mjs `kebab`). */
const cliName = (folder: string) =>
  folder
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()

function importLine(names: string[]) {
  const one = `import { ${names.join(', ')} } from 'liquid-glass-elements'`
  if (one.length <= 90) return one
  return `import {\n${names.map((n) => `  ${n},`).join('\n')}\n} from 'liquid-glass-elements'`
}

function useFolder() {
  const meta = useOf('meta')
  const fileName = String((meta.preparedMeta.parameters as { fileName?: string }).fileName)
  return { meta, folder: folderOf(fileName), storyFile: storyFileOf(fileName) }
}

/** The page's description, in the current language (i18n/components.json). */
export function Description() {
  const locale = useLocale()
  const { folder, storyFile } = useFolder()
  // A second stories file in a folder (Popover/PopoverTail) can have its own description.
  const texts = components as Record<string, Record<Locale, string>>
  const text = (storyFile && texts[storyFile]?.[locale]) || (folder && texts[folder]?.[locale])
  return text ? <Markdown>{text}</Markdown> : null
}

/** Install and import: the npm package and the copy-paste command, for this component. */
export function Usage() {
  const locale = useLocale()
  const { folder } = useFolder()
  const names = folder ? exportsOf(folder) : []
  if (!folder || !names.length) return null
  return (
    <section>
      <h2 id="usage">{t('usage.heading', locale)}</h2>
      <p>
        <Rich text={t('usage.npm', locale)} />
      </p>
      <Source
        language="tsx"
        dark
        code={`npm install liquid-glass-elements\n\n${t('usage.entryComment', locale)}\nimport 'liquid-glass-elements/styles.css'\n\n${importLine(names)}`}
      />
      <p>
        <Rich text={t('usage.copy', locale, { guide: GUIDE_COPY })} />
      </p>
      <Source
        language="bash"
        dark
        code={
          folder === CORE_FOLDER
            ? `${CLI} init --css src/index.css`
            : `${CLI} init --css src/index.css   ${t('usage.firstTime', locale)}\n${CLI} add ${cliName(folder)}`
        }
      />
      <p>{t('usage.shadcn', locale)}</p>
      <Source
        language="bash"
        dark
        code={`npx shadcn@latest add ${REGISTRY}/${folder === CORE_FOLDER ? 'liquid-glass' : cliName(folder)}.json`}
      />
    </section>
  )
}

/** The accessibility section: what the component handles and what the caller still has to do. */
export function A11yNotes() {
  const locale = useLocale()
  const { folder } = useFolder()
  const notes = folder
    ? (a11yNotes as Record<string, Record<Locale, string[]>>)[folder]?.[locale]
    : undefined
  if (!notes?.length) return null
  return (
    <section>
      <h2 id="a11y">{t('a11y.heading', locale)}</h2>
      <ul>
        {notes.map((n) => (
          <li key={n}>
            <Rich text={n} />
          </li>
        ))}
      </ul>
      <p>
        <Rich text={t('a11y.more', locale, { guide: GUIDE_A11Y })} />
      </p>
    </section>
  )
}

/** The words Storybook's props table writes itself, in Chinese. */
const TABLE_ZH: Record<string, string> = {
  Name: '名称',
  Description: '说明',
  Default: '默认值',
  Control: '控件',
  'Set object': '设置对象',
  'Set array': '设置数组',
  'Set string': '设置字符串',
  'Set number': '设置数字',
  'Set boolean': '设置布尔值',
  'Set color': '设置颜色',
  'Set date': '设置日期',
  'Choose option...': '选择…',
  'Choose option…': '选择…',
  'Reset controls': '重置控件',
  'Edit JSON': '编辑 JSON',
  'Show more...': '显示更多…',
  'Show less': '收起',
  Required: '必填',
}

/** Rewrites the table's own English (headers, buttons) while the page is in Chinese. */
function useTableWords(ref: React.RefObject<HTMLElement | null>, locale: Locale) {
  useLayoutEffect(() => {
    const root = ref.current
    if (!root || locale !== 'zh') return
    const fix = () => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const parent = n.parentElement
        if (!parent || parent.closest('code, pre, .docblock-argstable-body td:first-child span'))
          continue
        const zh = TABLE_ZH[n.nodeValue?.trim() ?? '']
        if (zh) n.nodeValue = zh
      }
      for (const el of root.querySelectorAll<HTMLElement>('[title], [aria-label]')) {
        for (const attr of ['title', 'aria-label']) {
          const zh = TABLE_ZH[el.getAttribute(attr) ?? '']
          if (zh) el.setAttribute(attr, zh)
        }
      }
    }
    fix()
    const observer = new MutationObserver(fix)
    observer.observe(root, { subtree: true, childList: true, characterData: true })
    return () => observer.disconnect()
  }, [ref, locale])
}

type Args = Record<string, unknown>
type StoryLike = {
  id: string
  argTypes: Record<string, { control?: unknown; options?: unknown; mapping?: unknown }>
  tags: string[]
}

/** The primary story's args, kept in sync with the canvas (as Storybook's own Controls block). */
function useStoryArgs(story: StoryLike | undefined) {
  const context = useContext(DocsContext)
  const [args, setArgs] = useState<Args>(() =>
    story ? (context.getStoryContext(story as never).args as Args) : {},
  )
  useEffect(() => {
    if (!story) return
    const onUpdated = (e: { storyId: string; args: Args }) => {
      if (e.storyId === story.id) setArgs(e.args)
    }
    context.channel.on('storyArgsUpdated', onUpdated)
    return () => context.channel.off('storyArgsUpdated', onUpdated)
  }, [story, context.channel])
  const updateArgs = (updatedArgs: Args) =>
    story && context.channel.emit('updateStoryArgs', { storyId: story.id, updatedArgs })
  const resetArgs = (argNames?: string[]) =>
    story && context.channel.emit('resetStoryArgs', { storyId: story.id, argNames })
  return { args, updateArgs, resetArgs }
}

function toArgTypes(rows: PropRow[], locale: Locale, story?: StoryLike, live = false) {
  const out: Record<string, unknown> = {}
  for (const r of rows) {
    const custom = story?.argTypes[r.name]
    const control = live ? (custom?.control ?? r.control ?? false) : false
    out[r.name] = {
      name: r.name,
      description: r[locale],
      type: { required: r.required, name: 'other', value: r.type },
      table: {
        type: { summary: r.type },
        defaultValue: r.default !== undefined ? { summary: r.default } : undefined,
      },
      control,
      options: custom?.options ?? r.options,
      ...(custom?.mapping ? { mapping: custom.mapping } : {}),
    }
  }
  return out
}

const tabStyle = (active: boolean) => ({
  font: 'inherit',
  fontSize: 13,
  padding: '6px 12px',
  border: 'none',
  borderBottom: `2px solid ${active ? '#0a6fe0' : 'transparent'}`,
  background: 'transparent',
  color: 'inherit',
  fontWeight: active ? 600 : 400,
  opacity: active ? 1 : 0.75,
  cursor: 'pointer',
})

/**
 * The props table, in the current language: every export of the folder in its own tab, our props
 * first, then the primitive's (Radix) and the HTML attributes the page edits. Built from
 * generated/props (scripts/props-docs.mjs), so each row has an English and a Chinese text. On
 * the pages in LIVE_PAGES the main export's controls edit the primary example.
 */
export function Props() {
  const locale = useLocale()
  const { meta, folder } = useFolder()
  const context = useContext(DocsContext)
  const file = folder ? propsFiles[`/generated/props/${folder}.json`] : undefined
  const exportsWithRows = file?.exports.filter((e) => e.rows.length) ?? []
  const main = exportsWithRows.find((e) => e.name === file?.main) ?? exportsWithRows[0]
  const [active, setActive] = useState<string | undefined>(undefined)
  const current = exportsWithRows.find((e) => e.name === active) ?? main
  const live = LIVE_PAGES.has(meta.preparedMeta.title.split('/').pop() ?? '')
  const stories = context.componentStories() as unknown as StoryLike[]
  const primary = stories.find((s) => s.tags.includes('autodocs')) ?? stories[0]
  const { args, updateArgs, resetArgs } = useStoryArgs(live ? primary : undefined)
  const ref = useRef<HTMLDivElement>(null)
  useTableWords(ref, locale)
  if (!file) return null
  const isLive = live && current === main
  return (
    <section>
      <h2 id="props">{t('props.heading', locale)}</h2>
      <p>
        <Rich text={t(live ? 'props.live' : 'props.static', locale)} />
      </p>
      {exportsWithRows.length > 1 ? (
        <div
          role="tablist"
          aria-label={t('props.tabs', locale)}
          style={{ borderBottom: '1px solid rgba(128,128,128,0.25)', marginBottom: 8 }}
          onKeyDown={(e) => {
            const i = exportsWithRows.indexOf(current!)
            const to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : undefined
            if (to === undefined) return
            e.preventDefault()
            const next = exportsWithRows[(to + exportsWithRows.length) % exportsWithRows.length]
            setActive(next.name)
            requestAnimationFrame(() =>
              (
                e.currentTarget.querySelector(`[data-export="${next.name}"]`) as HTMLElement | null
              )?.focus(),
            )
          }}
        >
          {exportsWithRows.map((e) => (
            <button
              key={e.name}
              type="button"
              role="tab"
              data-export={e.name}
              aria-selected={e === current}
              tabIndex={e === current ? 0 : -1}
              style={tabStyle(e === current)}
              onClick={() => setActive(e.name)}
            >
              {e.name}
            </button>
          ))}
        </div>
      ) : null}
      <div ref={ref} lang={locale === 'zh' ? 'zh-CN' : 'en'}>
        {current ? (
          isLive ? (
            <PureArgsTable
              key={`${current.name}-${locale}`}
              rows={toArgTypes(current.rows, locale, primary, true) as never}
              args={args}
              updateArgs={updateArgs}
              resetArgs={resetArgs}
              storyId={primary?.id}
              sort="none"
            />
          ) : (
            <PureArgsTable
              key={`${current.name}-${locale}`}
              rows={toArgTypes(current.rows, locale) as never}
              sort="none"
            />
          )
        ) : (
          <p>{t('props.none', locale)}</p>
        )}
      </div>
    </section>
  )
}

/** The page's stories after the primary one, each with its description in the current language. */
export function Stories() {
  const locale = useLocale()
  const { folder, storyFile } = useFolder()
  const context = useContext(DocsContext)
  const resolved = useOf('meta') as unknown as {
    csfFile: { moduleExports: Record<string, unknown> }
  }
  const all = context.componentStories() as unknown as (StoryLike & {
    name: string
    moduleExport: unknown
    usesMount?: boolean
    parameters: { docs?: { description?: { story?: string } } }
  })[]
  const autodocs = all.filter((s) => s.tags.includes('autodocs') && !s.usesMount)
  const primary = autodocs[0]
  const rest = autodocs.filter((s) => s !== primary)
  if (!rest.length) return null
  const exportName = (s: (typeof all)[number]) =>
    Object.entries(resolved.csfFile.moduleExports).find(([, v]) => v === s.moduleExport)?.[0]
  const zhTexts =
    (storiesZh as Record<string, Record<string, string>>)[storyFile ?? folder ?? ''] ?? {}
  return (
    <>
      <h2 id="stories">{t('stories.heading', locale)}</h2>
      {rest.map((s) => {
        const en = s.parameters.docs?.description?.story
        const name = exportName(s)
        const text = locale === 'zh' ? (name ? zhTexts[name] : undefined) : en
        return (
          <Anchor key={s.id} storyId={s.id}>
            <Subheading>{s.name}</Subheading>
            {text ? <Markdown>{text}</Markdown> : null}
            <Canvas
              of={s.moduleExport as never}
              story={{ __forceInitialArgs: true } as never}
              source={{ __forceInitialArgs: true } as never}
            />
          </Anchor>
        )
      })}
    </>
  )
}
