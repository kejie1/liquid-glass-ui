import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Source, useOf } from '@storybook/addon-docs/blocks'
import manifestJson from '../cli/manifest.json'
import {
  DEFAULT_DIR,
  npmDeps,
  resolveItems,
  stylesEntry,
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

const isCss = (target: string) => target.endsWith('.css')
const header = (target: string) => {
  const line = `===== ${DEFAULT_DIR}/${target} =====`
  return isCss(target) ? `/* ${line} */` : `// ${line}`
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

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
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
          announce(`已复制：${label.replace(/^复制\s*/, '')}`)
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
          <Source language={isCss(row.target) ? 'css' : 'tsx'} code={code ?? '// 加载中…'} dark />
        ) : null}
      </details>
    </li>
  )
}

interface SingleEntry {
  tsx: string
  css: string
  bytes: { tsx: number; css: number }
  npm: Record<string, string>
}

/** The merged `<Name>.tsx` and `<Name>.css`, from the generated files this site serves. */
function SingleFile({
  name,
  announce,
  guide,
}: {
  name: string
  announce: Announce
  guide?: string
}) {
  const [entry, setEntry] = useState<SingleEntry | null | undefined>(undefined)
  useEffect(() => {
    let live = true
    fetch('./single-file/index.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((index: { files: Record<string, SingleEntry> }) => {
        if (live) setEntry(index.files[name] ?? null)
      })
      .catch(() => live && setEntry(null))
    return () => {
      live = false
    }
  }, [name])
  if (entry === undefined) return null
  if (entry === null) return null
  const fetchText = (file: string) =>
    fetch(`./single-file/${file}`).then((r) => {
      if (!r.ok) throw new Error(file)
      return r.text()
    })
  const kb = (n: number) => `${(n / 1024).toFixed(0)} kB`
  const install = Object.entries(entry.npm).map(([n, v]) => `${n}@${v}`)
  const rows: [string, number][] = [
    [entry.tsx, entry.bytes.tsx],
    [entry.css, entry.bytes.css],
  ]
  return (
    <section>
      <h2 id="single-file">单文件版本</h2>
      <p>
        不想放一堆文件？下面是把 {name} 需要的全部源码（玻璃引擎、辅助函数、依赖的其它组件）合并成的{' '}
        <strong>
          一个 <code>{entry.tsx}</code>
        </strong>
        ，样式在旁边的{' '}
        <strong>
          <code>{entry.css}</code>
        </strong>
        里，两个文件放在同一目录即可（<code>.tsx</code> 顶部已经{' '}
        <code>{`import './${entry.css}'`}</code>
        ）。只剩 React 和 npm 包是外部导入。
      </p>
      <div style={box}>
        <ul style={{ padding: 0, margin: '8px 0' }}>
          {rows.map(([file, bytes]) => (
            <li
              key={file}
              style={{
                listStyle: 'none',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 8,
                margin: '6px 0',
              }}
            >
              <code style={{ ...mono, fontSize: 13, flex: 1 }}>
                {file} <span style={{ opacity: 0.6 }}>({kb(bytes)})</span>
              </code>
              <CopyButton
                label={`复制 ${file}（单文件版本）`}
                getText={() => fetchText(file)}
                announce={announce}
              />
              <button
                type="button"
                aria-label={`下载 ${file}`}
                style={button()}
                onClick={async () => {
                  try {
                    download(file, await fetchText(file))
                    announce(`已开始下载：${file}`)
                  } catch {
                    announce('下载失败')
                  }
                }}
              >
                下载
              </button>
            </li>
          ))}
        </ul>
        {install.length ? (
          <>
            <p style={{ margin: '12px 0 0' }}>需要安装的 npm 包：</p>
            <Source language="bash" code={`npm install ${install.join(' ')}`} dark />
          </>
        ) : null}
        <p style={{ fontSize: 14, opacity: 0.85 }}>
          样式是不带 Tailwind 指令的普通 CSS，Tailwind v4 的项目直接可用；不含{' '}
          <code>theme.css</code> 里给 Tailwind 用的主题颜色别名（accent 等工具类，要用请走
          CLI）。每个单文件自带一份玻璃引擎和 主题上下文，所以同时用多个单文件时，
          <code>ThemeProvider</code> 不会跨文件生效，请用 <code>.dark</code> 类和{' '}
          <code>data-accent</code> 属性切换（见
          {guide ? (
            <>
              {' '}
              <a href={docsHref(guide)} target="_top">
                手动安装（复制代码）
              </a>
            </>
          ) : (
            '手动安装指南'
          )}
          ）；组件多的项目建议用 CLI，引擎只有一份。
        </p>
      </div>
    </section>
  )
}

/**
 * The "源码 / 复制代码" block of every component docs page: the CLI command, then every file
 * the component needs (the same closure `add` copies, from cli/manifest.json) with a copy button
 * each and one for all of them, the npm install command, and the single-file version. Driven by
 * the manifest, so it never needs editing per page.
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
    const has = new Set(items.flatMap((i) => i.files.map((f) => f.target)))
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
    const inStyles = (t: string) => t.startsWith('styles/')
    const ownGroup = (t: string) => (inStyles(t) ? '样式' : isCore ? '核心文件' : '组件')
    add(item, ownGroup)
    for (const i of items) {
      if (i.name === item.name || i.kind === 'core') continue
      add(i, (t) => (inStyles(t) ? '样式' : i.kind === 'component' ? '依赖的组件' : '辅助文件'))
    }
    if (!isCore) {
      const core = items.find((i) => i.kind === 'core')
      if (core) add(core, () => '核心文件')
    }
    // The styles entry the CLI writes: the imports for exactly these parts, in cascade order.
    const entryText = manifest.styles ? stylesEntry(manifest, (t) => has.has(t), null) : null
    if (manifest.styles && entryText) {
      rows.push({
        key: 'styles-entry',
        target: manifest.styles.entry,
        group: '样式',
        load: async () => entryText,
      })
    }
    const own = npmDeps(items.filter((i) => i.kind !== 'core'))
    const all = npmDeps(items)
    return { item, isCore, rows, items, own, all }
  }, [folder])

  if (!folder || !data) return null
  const { item, isCore, rows, items, own, all } = data
  const shown = rows.filter((r) => withCore || r.group !== '核心文件')
  const groupOrder = ['组件', '依赖的组件', '辅助文件', '样式', '核心文件']
  const groups = groupOrder
    .map((g) => ({ name: g, rows: shown.filter((r) => r.group === g) }))
    .filter((g) => g.rows.length)
  const ordered = groups.flatMap((g) => g.rows)
  const cliName = isCore
    ? 'init'
    : `add ${item.name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}`
  const deps = Object.entries(withCore || isCore ? all : own)
  const install = deps.length ? `npm install ${deps.map(([n, v]) => `${n}@${v}`).join(' ')}` : null
  const others = items.filter((i) => i.kind === 'component' && i.name !== item.name)

  const copyAll = async () => {
    const texts = await Promise.all(ordered.map((r) => r.load()))
    return ordered.map((r, i) => `${header(r.target)}\n${texts[i]}`).join('\n\n')
  }

  return (
    <>
      <section>
        <h2 id="copy-source">源码 / 复制代码</h2>
        <p>
          <strong>推荐用 CLI</strong>：一条命令把下面所有文件（含依赖的组件、辅助文件和样式）复制到{' '}
          <code>{DEFAULT_DIR}/</code>，并改好导入路径：
        </p>
        <Source language="bash" code={`${CLI} ${cliName}`} dark />
        <p>
          手动复制也行：下面列的就是 CLI 会复制的全部 <strong>{ordered.length}</strong> 个文件，
          路径相对于 <code>{DEFAULT_DIR}/</code>（导入路径已按这个目录改好）。每个文件可以单独复制，
          也可以「全部复制」，剪贴板里每个文件前有路径注释，按注释拆成文件即可。
        </p>
        <div style={box}>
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
              label={`复制全部 ${ordered.length} 个文件（含路径注释）`}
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
              {g.name === '样式' ? (
                <p style={{ fontSize: 14, opacity: 0.85 }}>
                  <code>{manifest.styles?.entry}</code> 是样式入口，在应用里 Tailwind 之后导入一次；
                  已有其它组件时，把这里的导入按相同顺序合并进你已有的入口。
                </p>
              ) : null}
            </div>
          ))}
          <h3>npm 依赖</h3>
          {install ? (
            <>
              <Source language="bash" code={install} dark />
              <CopyButton label="复制 npm 安装命令" getText={() => install} announce={announce}>
                复制安装命令
              </CopyButton>
            </>
          ) : (
            <p>没有额外的 npm 依赖（需要 react 和 react-dom）。</p>
          )}
          {isCore || withCore ? (
            <p style={{ fontSize: 14, opacity: 0.85 }}>
              另需要 react / react-dom（18.2+ 或 19），以及 Tailwind CSS v4。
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
      <SingleFile
        name={isCore ? 'GlassSurface' : item.name}
        announce={announce}
        guide={links.guide}
      />
    </>
  )
}
