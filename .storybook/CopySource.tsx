import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Source, useOf } from '@storybook/addon-docs/blocks'
import manifestJson from '../cli/manifest.json'
import {
  npmDeps,
  resolveItems,
  stylesBlock,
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
  padding: '8px 20px 12px',
  margin: '12px 0 24px',
}
const tabStyle = (active: boolean): CSSProperties => ({
  font: 'inherit',
  fontSize: 13,
  padding: '6px 12px',
  marginRight: 6,
  marginBottom: 6,
  borderRadius: 999,
  border: '1px solid rgba(128,128,128,0.35)',
  background: active ? '#0a84ff' : 'transparent',
  color: active ? '#fff' : 'inherit',
  cursor: 'pointer',
})

/** The component's own files and the helpers only it brings, ready to paste. */
function FileTabs({ files }: { files: { path: string; target: string; note?: string }[] }) {
  const [active, setActive] = useState(0)
  const [code, setCode] = useState<Record<string, string>>({})
  const file = files[Math.min(active, files.length - 1)]
  useEffect(() => {
    if (!file || code[file.path] !== undefined) return
    const load = sources[`/${file.path}`]
    if (!load) return
    let live = true
    load().then((raw) => {
      if (live)
        setCode((c) => ({
          ...c,
          [file.path]: transformFile(raw, file.path, known, { version: manifest.version }),
        }))
    })
    return () => {
      live = false
    }
  }, [file, code])
  if (!file) return null
  return (
    <div>
      <div role="tablist" aria-label="源文件" style={{ marginTop: 8 }}>
        {files.map((f, i) => (
          <button
            key={f.path}
            type="button"
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            style={tabStyle(i === active)}
            title={f.note}
          >
            {f.target}
            {f.note ? ' *' : ''}
          </button>
        ))}
      </div>
      <Source
        language={file.path.endsWith('.css') ? 'css' : 'tsx'}
        code={code[file.path] ?? '// 加载中…'}
        dark
      />
    </div>
  )
}

/**
 * The "源码 / 复制代码" block of every component docs page: the full source to paste (with its
 * imports already rewritten for src/components/liquid-glass), what else to copy, the npm install
 * command and the CLI command. Driven by cli/manifest.json, so it never needs editing per page.
 */
export function CopySource() {
  const meta = useOf('meta')
  const fileName = String((meta.preparedMeta.parameters as { fileName?: string }).fileName ?? '')
  const folder = fileName.match(/\/components\/([^/]+)\//)?.[1]
  const links = useDocsLinks()

  const data = useMemo(() => {
    if (!folder) return null
    const item = manifest.items[folder]
    if (!item || item.kind !== 'component') return null
    const { items } = resolveItems(manifest, [item.name])
    const components = items.filter((i) => i.kind === 'component' && i.name !== item.name)
    const helpers = items.filter((i) => i.kind === 'lib' || i.kind === 'css')
    // The styles entry for this component alone: the base and every CSS part it brings.
    const css = new Set(items.flatMap((i) => i.files.map((f) => f.target)))
    const entry = manifest.styles ? stylesBlock(manifest, (t) => css.has(t)) : null
    const own = Object.entries(npmDeps(items.filter((i) => i.kind !== 'core')))
    return { item, components, helpers, own, entry }
  }, [folder])

  if (!folder) return null
  if (folder === 'GlassSurface') return <CoreNote guide={links.guide} />
  if (!data) return null
  const { item, components, helpers, own, entry } = data
  const cliName = item.name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
  const files = [
    ...item.files.map((f) => ({ ...f })),
    ...helpers.flatMap((h: ManifestItem) =>
      h.files.map((f) => ({
        ...f,
        note:
          h.kind === 'css'
            ? '共享样式：几个组件共用，已复制过就不用再复制'
            : '辅助文件：已复制过就不用再复制',
      })),
    ),
  ]
  const install = own.length ? `npm install ${own.map(([n, v]) => `${n}@${v}`).join(' ')}` : null

  return (
    <section>
      <h2 id="copy-source">源码 / 复制代码</h2>
      <p>
        不想装包，可以把源码直接放进项目（默认目录 <code>src/components/liquid-glass/</code>
        ，下面的代码已按这个目录改好导入路径）。用 CLI 一条命令完成：
      </p>
      <Source language="bash" code={`${CLI} add ${cliName}`} dark />
      <div style={box}>
        <h3>需要的其它部分</h3>
        <ul>
          <li>
            <strong>核心文件</strong>（玻璃引擎、<code>cn</code>、ThemeProvider、令牌和基础 CSS，
            整个项目只需复制一次）：<code>{CLI} init</code>
            {links.guide ? (
              <>
                ，或按{' '}
                <a href={docsHref(links.guide)} target="_top">
                  手动安装（复制代码）
                </a>{' '}
                手动复制
              </>
            ) : null}
            。
          </li>
          {components.length ? (
            <li>
              <strong>其它组件</strong>：
              {components.map((c, i) => (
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
              （CLI 会一并复制）
            </li>
          ) : null}
          {helpers.length ? (
            <li>
              <strong>辅助文件</strong>：{helpers.map((h) => h.files[0].target).join('、')}
              （下方标 * 的标签页）
            </li>
          ) : null}
        </ul>
        {entry ? (
          <>
            <h3>样式</h3>
            <p>
              每个组件只带自己的 CSS（<code>styles/parts/</code>）。CLI 会自动更新{' '}
              <code>styles/liquid-glass.css</code>{' '}
              里的导入；手动复制时，让它的导入块包含下面这些行， 并保持这个顺序（已有其它组件时，按{' '}
              <code>cli/manifest.json</code> 的 <code>styles.order</code> 插入）：
            </p>
            <Source language="css" code={entry} dark />
          </>
        ) : null}
        <h3>npm 依赖</h3>
        {install ? (
          <Source language="bash" code={install} dark />
        ) : (
          <p>除核心的 clsx、tailwind-merge 外没有其它依赖。</p>
        )}
      </div>
      <h3>源文件</h3>
      <FileTabs key={item.name} files={files} />
    </section>
  )
}

function CoreNote({ guide }: { guide?: string }) {
  return (
    <section>
      <h2 id="copy-source">源码 / 复制代码</h2>
      <p>
        GlassSurface 属于核心文件，<code>{CLI} init</code> 会和玻璃引擎、主题、基础 CSS 一起复制。
        {guide ? (
          <>
            {' '}
            手动复制见{' '}
            <a href={docsHref(guide)} target="_top">
              手动安装（复制代码）
            </a>
            。
          </>
        ) : null}
      </p>
      <FileTabs
        files={manifest.items.core.files.filter(
          (f) => f.path.startsWith('src/components/') || f.path.startsWith('src/vendor/'),
        )}
      />
    </section>
  )
}
