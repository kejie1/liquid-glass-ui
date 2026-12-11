import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Source, useOf } from '@storybook/addon-docs/blocks'
import manifestJson from '../cli/manifest.json'
import { CORE_ITEM, NAMESPACE, SITE, kebab } from '../scripts/lib/names.mjs'
import {
  DEFAULT_DIR,
  buildStylesheet,
  npmDeps,
  resolveItems,
  transformFile,
  type Manifest,
  type ManifestItem,
} from '../cli/lib/transform.mjs'

const manifest = manifestJson as Manifest
const CLI = 'npx liquid-glass-elements@latest'
const known = new Set(Object.values(manifest.items).flatMap((i) => i.files.map((f) => f.path)))

// Every copyable source file, loaded on demand as text.
const sources = import.meta.glob(
  ['/src/**/*.{ts,tsx,css}', '!/src/**/*.test.{ts,tsx}', '!/src/**/*.stories.tsx'],
  { query: '?raw', import: 'default' },
) as Record<string, () => Promise<string>>

/** One file of the copy-paste closure, as the CLI would write it into the project. */
interface Row {
  key: string
  /** Path inside the install directory, e.g. `Button/Button.tsx`. */
  target: string
  group: string
  load: () => Promise<string>
}

const cache = new Map<string, Promise<string>>()
function loadSource(path: string): Promise<string> {
  let p = cache.get(path)
  if (!p) {
    const load = sources[`/${path}`]
    p = load
      ? load().then((raw) => transformFile(raw, path, known, { version: manifest.version }))
      : Promise.reject(new Error(`missing ${path}`))
    cache.set(path, p)
  }
  return p
}

const STYLES = manifest.styles?.entry ?? 'styles/liquid-glass.css'

/** The one stylesheet, built from the repository's CSS exactly as `init` writes it. */
let stylesheet: Promise<string> | undefined
function loadStylesheet(): Promise<string> {
  stylesheet ??= Promise.all(
    (manifest.styles?.sources ?? []).map(async (path) => ({
      path,
      code: await sources[`/${path}`]!(),
    })),
  ).then((parts) => buildStylesheet(parts, { version: manifest.version }))
  return stylesheet
}

const header = (target: string) => `// ===== ${DEFAULT_DIR}/${target} =====`

/** Save text as a file (the stylesheet is too long to read, and easier to drop in as a file). */
function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/css;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    // Not a secure context, or the clipboard is blocked in this frame: the old way.
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    if (!ok) throw new Error('copy failed')
  }
}

interface IndexEntry {
  id: string
  title: string
  type: string
  importPath: string
}

/** Docs page ids by component folder, and the guide's id, from the story index. */
function useDocsLinks() {
  const [links, setLinks] = useState<{ byFolder: Record<string, string>; guide?: string }>({
    byFolder: {},
  })
  useEffect(() => {
    let live = true
    fetch('./index.json')
      .then((r) => r.json())
      .then((index: { entries: Record<string, IndexEntry> }) => {
        const byFolder: Record<string, string> = {}
        let guide: string | undefined
        for (const e of Object.values(index.entries)) {
          if (e.type !== 'docs') continue
          const m = e.importPath.match(/\/components\/([^/]+)\//)
          if (m && !byFolder[m[1]]) byFolder[m[1]] = e.id
          if (e.title.endsWith('手动安装（复制代码）')) guide = e.id
        }
        if (live) setLinks({ byFolder, guide })
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])
  return links
}

const docsHref = (id: string) => `./?path=/docs/${id}`

const box: CSSProperties = {
  border: '1px solid rgba(128,128,128,0.25)',
  borderRadius: 12,
  padding: '8px 20px 14px',
  margin: '12px 0 24px',
}
const button = (primary = false): CSSProperties => ({
  font: 'inherit',
  fontSize: 13,
  lineHeight: 1.2,
  padding: '6px 12px',
  borderRadius: 999,
  border: '1px solid rgba(128,128,128,0.35)',
  background: primary ? '#0a6fe0' : 'transparent',
  color: primary ? '#fff' : 'inherit',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
})
const mono: CSSProperties = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }

type Announce = (message: string) => void

/** A button that copies what `getText` returns, labelled for screen readers, then says so. */
function CopyButton({
  label,
  children = '复制',
  getText,
  announce,
  primary,
}: {
  label: string
  children?: string
  getText: () => Promise<string> | string
  announce: Announce
  primary?: boolean
}) {
  const [done, setDone] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <button
      type="button"
      aria-label={label}
      style={button(primary)}
      onClick={async () => {
        try {
          await writeClipboard(await getText())
          setDone(true)
          announce(
            `已复制：${label.replace(/^(全部)?复制[：\s]*/, (_, all) => (all ? '全部 ' : ''))}`,
          )
          clearTimeout(timer.current)
          timer.current = setTimeout(() => setDone(false), 2000)
        } catch {
          announce('复制失败，请手动选中复制')
        }
      }}
    >
      {done ? '已复制' : children}
    </button>
  )
}

/** One file: its path, a copy button and the code on demand. */
function FileRow({ row, announce }: { row: Row; announce: Announce }) {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState<string>()
  useEffect(() => {
    if (!open || code !== undefined) return
    let live = true
    row.load().then((text) => live && setCode(text))
    return () => {
      live = false
    }
  }, [open, code, row])
  return (
    <li style={{ listStyle: 'none', margin: '4px 0' }}>
      <details onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
        <summary
          style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: 2 }}
        >
          <code style={{ ...mono, fontSize: 13, flex: 1, overflowWrap: 'anywhere' }}>
            {row.target}
          </code>
          {/* Buttons inside <summary> would toggle it; this one only copies. */}
          <span
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            style={{ display: 'flex' }}
          >
            <CopyButton
              label={`复制 ${row.target}`}
              getText={() => row.load()}
              announce={announce}
            />
          </span>
        </summary>
        {open ? (
          <Source
            language={row.target.endsWith('.css') ? 'css' : 'tsx'}
            code={code ?? '// 加载中…'}
            dark
          />
        ) : null}
      </details>
    </li>
  )
}

const tabButton = (active: boolean): CSSProperties => ({
  font: 'inherit',
  fontSize: 14,
  padding: '8px 16px',
  border: 'none',
  borderBottom: `2px solid ${active ? '#0a6fe0' : 'transparent'}`,
  background: 'transparent',
  color: 'inherit',
  fontWeight: active ? 600 : 400,
  opacity: active ? 1 : 0.7,
  cursor: 'pointer',
})

/** Accessible tabs (arrow keys, Home, End), in the shape shadcn/ui's docs use. */
function Tabs({
  label,
  tabs,
}: {
  label: string
  tabs: { id: string; label: string; panel: React.ReactNode }[]
}) {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const move = (to: number) => {
    const i = (to + tabs.length) % tabs.length
    setActive(i)
    refs.current[i]?.focus()
  }
  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        style={{ borderBottom: '1px solid rgba(128,128,128,0.25)', marginBottom: 12 }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') move(active + 1)
          else if (e.key === 'ArrowLeft') move(active - 1)
          else if (e.key === 'Home') move(0)
          else if (e.key === 'End') move(tabs.length - 1)
          else return
          e.preventDefault()
        }}
      >
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`copy-tab-${t.id}`}
            aria-selected={i === active}
            aria-controls={`copy-panel-${t.id}`}
            tabIndex={i === active ? 0 : -1}
            style={tabButton(i === active)}
            onClick={() => setActive(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`copy-panel-${t.id}`}
          aria-labelledby={`copy-tab-${t.id}`}
          hidden={i !== active}
          tabIndex={0}
        >
          {i === active ? t.panel : null}
        </div>
      ))}
    </div>
  )
}

/** The one-time setup: the single stylesheet, with copy and download buttons and the import line. */
export function StylesSetup() {
  const [css, setCss] = useState<string>()
  const [message, setMessage] = useState('')
  const announce = useCallback<Announce>((text) => {
    setMessage('')
    requestAnimationFrame(() => setMessage(text))
  }, [])
  useEffect(() => {
    let live = true
    loadStylesheet().then((text) => live && setCss(text))
    return () => {
      live = false
    }
  }, [])
  const kb = css ? Math.round(css.length / 1024) : null
  return (
    <div id="copy-styles">
      <h3>样式（整个项目只需一次）</h3>
      <p style={{ fontSize: 14 }}>
        所有组件共用一个样式文件，保存为 <code>{`${DEFAULT_DIR}/${STYLES}`}</code>
        {kb ? `（约 ${kb} kB，未压缩）` : ''}，在全局样式表里 Tailwind
        之后导入一次；之后添加组件不再需要 CSS。CLI 的 <code>init</code> 会自动完成这两步。
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '8px 0' }}>
        <CopyButton
          label={`复制样式文件（${STYLES}）`}
          getText={loadStylesheet}
          announce={announce}
          primary
        >
          复制样式文件
        </CopyButton>
        <button
          type="button"
          style={button()}
          aria-label={`下载 ${STYLES.split('/').pop()}`}
          onClick={async () => {
            download('liquid-glass.css', await loadStylesheet())
            announce('已下载 liquid-glass.css')
          }}
        >
          下载 liquid-glass.css
        </button>
      </div>
      <span
        role="status"
        aria-live="polite"
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          overflow: 'hidden',
          clip: 'rect(0 0 0 0)',
          whiteSpace: 'nowrap',
        }}
      >
        {message}
      </span>
      <Source
        language="css"
        code={`/* src/index.css */\n@import 'tailwindcss';\n@import './components/liquid-glass/${STYLES}';`}
        dark
      />
      <p style={{ fontSize: 14, opacity: 0.85 }}>
        这里是 CSS 而不是 Tailwind 类：背景模糊（backdrop-filter）、SVG 折射、多层高光、系统偏好
        （深色、降低透明度、增强对比度、减弱动态效果、强制颜色）的变体和设计令牌都不是工具类能表达的。
        文件里没有 Tailwind 指令，组件也不用 Tailwind 工具类，所以不需要 <code>@source</code>。
      </p>
    </div>
  )
}

/**
 * The "源码 / 复制代码" block of every component docs page, in two tabs like shadcn/ui's:
 * "命令行" (the shadcn registry URL and namespace, and this library's own CLI) and "手动" (every
 * file the CLI's `add` copies, with a copy button each and one for all of them, and the npm
 * install command). Driven by cli/manifest.json, so it never needs editing per page.
 */
export function CopySource() {
  const meta = useOf('meta')
  const fileName = String((meta.preparedMeta.parameters as { fileName?: string }).fileName ?? '')
  const folder = fileName.match(/\/components\/([^/]+)\//)?.[1]
  const links = useDocsLinks()
  const [withCore, setWithCore] = useState(true)
  const [message, setMessage] = useState('')
  const messageTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const announce = useCallback<Announce>((text) => {
    setMessage('')
    // Clearing first makes a repeated message announce again.
    requestAnimationFrame(() => setMessage(text))
    clearTimeout(messageTimer.current)
    messageTimer.current = setTimeout(() => setMessage(''), 2500)
  }, [])
  useEffect(() => () => clearTimeout(messageTimer.current), [])

  const data = useMemo(() => {
    if (!folder) return null
    const isCore = folder === 'GlassSurface'
    const item = manifest.items[isCore ? 'core' : folder]
    if (!item || (!isCore && item.kind !== 'component')) return null
    const { items } = resolveItems(manifest, [item.name])
    const rows: Row[] = []
    const seen = new Set<string>()
    const add = (i: ManifestItem, group: string | ((target: string) => string)) => {
      for (const f of i.files) {
        if (seen.has(f.path)) continue
        seen.add(f.path)
        rows.push({
          key: f.path,
          target: f.target,
          group: typeof group === 'function' ? group(f.target) : group,
          load: () => loadSource(f.path),
        })
      }
    }
    add(item, isCore ? '核心文件' : '组件')
    for (const i of items) {
      if (i.name === item.name || i.kind === 'core') continue
      add(i, i.kind === 'component' ? '依赖的组件' : '辅助文件')
    }
    if (!isCore) {
      const core = items.find((i) => i.kind === 'core')
      if (core) add(core, () => '核心文件')
    }
    const own = npmDeps(items.filter((i) => i.kind !== 'core'))
    const all = npmDeps(items)
    return { item, isCore, rows, items, own, all }
  }, [folder])

  if (!folder || !data) return null
  const { item, isCore, rows, items, own, all } = data
  const shown = rows.filter((r) => withCore || r.group !== '核心文件')
  const groupOrder = ['组件', '依赖的组件', '辅助文件', '核心文件']
  const groups = groupOrder
    .map((g) => ({ name: g, rows: shown.filter((r) => r.group === g) }))
    .filter((g) => g.rows.length)
  const ordered = groups.flatMap((g) => g.rows)
  const slug = isCore ? CORE_ITEM : kebab(item.name)
  const cliName = isCore ? 'init' : `add ${slug}`
  const registryUrl = `${SITE}/r/${slug}.json`
  const deps = Object.entries(withCore || isCore ? all : own)
  const install = deps.length ? `npm install ${deps.map(([n, v]) => `${n}@${v}`).join(' ')}` : null
  const others = items.filter((i) => i.kind === 'component' && i.name !== item.name)
  const ownFiles = item.files.length

  const copyAll = async () => {
    const texts = await Promise.all(ordered.map((r) => r.load()))
    return ordered.map((r, i) => `${header(r.target)}\n${texts[i]}`).join('\n\n')
  }

  const commandPanel = (
    <div>
      <h3>shadcn CLI（推荐）</h3>
      <p>
        在已经用 <code>npx shadcn@latest init</code> 初始化的项目里（Vite、Next.js 等，Tailwind v4，
        shadcn CLI 4.7 以上），一条命令把这个组件、它依赖的组件和基础文件
        {others.length ? <>（{others.map((c) => c.name).join('、')}）</> : null}
        复制进项目，并装好 npm 依赖：
      </p>
      <Source language="bash" code={`npx shadcn@latest add ${registryUrl}`} dark />
      <p style={{ fontSize: 14 }}>
        文件写到 <code>components.json</code> 里 <code>aliases.components</code> 指向的目录下的{' '}
        <code>liquid-glass/</code>（Vite 是 <code>src/components/liquid-glass/</code>
        ，没有 <code>src/</code> 的 Next.js 是 <code>components/liquid-glass/</code>），和下面的 CLI
        一致。第一个组件会带上基础文件（玻璃引擎、主题，以及唯一的样式文件 <code>{STYLES}</code>
        ），之后再加组件只会新增这个组件自己的 {ownFiles} 个 TypeScript 文件，不再带
        CSS。样式随第一个组件自动加载，不需要改你的 CSS 文件。
      </p>
      <h4>配置命名空间（可选）</h4>
      <p>
        在 <code>components.json</code> 里加上 <code>registries</code>，之后就可以用{' '}
        <code>{NAMESPACE}/名字</code> 代替完整网址：
      </p>
      <Source
        language="json"
        code={`{
  "registries": {
    "${NAMESPACE}": "${SITE}/r/{name}.json"
  }
}`}
        dark
      />
      <Source language="bash" code={`npx shadcn@latest add ${NAMESPACE}/${slug}`} dark />
      <h3>liquid-glass-elements CLI</h3>
      <p>
        不用 shadcn 也行，自带的 CLI 复制的是同一批文件（<code>init</code> 写一个{' '}
        <code>{STYLES}</code>，<code>add</code> 只复制组件的 TS 文件）：
      </p>
      <Source language="bash" code={`${CLI} ${cliName}`} dark />
      {isCore ? null : (
        <p style={{ fontSize: 14 }}>
          第一次使用先 <code>{CLI} init</code>。两条路径写出的组件源码完全一样。
        </p>
      )}
    </div>
  )

  const manualPanel = (
    <div>
      <p>
        手动复制：这个组件一共 <strong>{ordered.length}</strong> 个 TypeScript 文件， 路径相对于{' '}
        <code>{DEFAULT_DIR}/</code>（导入路径已按这个目录改好）。每个文件可以单独复制，
        也可以「全部复制」，剪贴板里每个文件前有路径注释，按注释拆成文件即可。组件文件夹里只有 .ts /
        .tsx，所有样式都在下面的一个 CSS 文件里。
      </p>
      <div style={box}>
        <StylesSetup />
        <h3>组件文件</h3>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 12,
            margin: '8px 0',
          }}
        >
          <CopyButton
            label={`全部复制：${ordered.length} 个文件（含路径注释）`}
            getText={copyAll}
            announce={announce}
            primary
          >
            全部复制
          </CopyButton>
          {!isCore ? (
            <label style={{ fontSize: 14 }}>
              <input
                type="checkbox"
                checked={withCore}
                onChange={(e) => setWithCore(e.target.checked)}
              />{' '}
              包含核心文件（玻璃引擎、主题、令牌；整个项目只需复制一次，已有则取消勾选）
            </label>
          ) : null}
        </div>
        {others.length ? (
          <p style={{ fontSize: 14, margin: '4px 0' }}>
            依赖的组件：
            {others.map((c, i) => (
              <span key={c.name}>
                {i ? '、' : ''}
                {links.byFolder[c.name] ? (
                  <a href={docsHref(links.byFolder[c.name])} target="_top">
                    {c.name}
                  </a>
                ) : (
                  c.name
                )}
              </span>
            ))}
            ，它们的文件已包含在下面。
          </p>
        ) : null}
        {groups.map((g) => (
          <div key={g.name}>
            <h3>
              {g.name} <span style={{ opacity: 0.6, fontWeight: 400 }}>({g.rows.length})</span>
            </h3>
            <ul style={{ padding: 0, margin: 0 }} aria-label={g.name}>
              {g.rows.map((r) => (
                <FileRow key={r.key} row={r} announce={announce} />
              ))}
            </ul>
          </div>
        ))}
        <h3>npm 依赖</h3>
        {install ? (
          <>
            <Source language="bash" code={install} dark />
            <CopyButton
              label="复制安装命令（npm install）"
              getText={() => install}
              announce={announce}
            >
              复制安装命令
            </CopyButton>
          </>
        ) : (
          <p>没有额外的 npm 依赖（需要 react 和 react-dom）。</p>
        )}
        {isCore || withCore ? (
          <p style={{ fontSize: 14, opacity: 0.85 }}>
            另需要 react / react-dom（18.2+ 或 19）；Tailwind 不是必需的。
            {links.guide ? (
              <>
                {' '}
                完整步骤见{' '}
                <a href={docsHref(links.guide)} target="_top">
                  手动安装（复制代码）
                </a>
                。
              </>
            ) : null}
          </p>
        ) : null}
      </div>
    </div>
  )

  return (
    <section>
      <h2 id="copy-source">源码 / 复制代码</h2>
      <Tabs
        label="安装方式"
        tabs={[
          { id: 'cli', label: '命令行', panel: commandPanel },
          { id: 'manual', label: '手动', panel: manualPanel },
        ]}
      />
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={
          message
            ? {
                position: 'fixed',
                left: '50%',
                bottom: 24,
                transform: 'translateX(-50%)',
                background: '#1d1d1f',
                color: '#fff',
                padding: '8px 16px',
                borderRadius: 999,
                fontSize: 14,
                zIndex: 10,
                boxShadow: '0 6px 24px rgba(0,0,0,0.25)',
              }
            : {
                position: 'absolute',
                width: 1,
                height: 1,
                overflow: 'hidden',
                clip: 'rect(0 0 0 0)',
              }
        }
      >
        {message}
      </div>
    </section>
  )
}
