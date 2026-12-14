import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Source, useOf } from '@storybook/addon-docs/blocks'
import { Rich, t, useLocale } from './i18n'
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
  group: Group
  load: () => Promise<string>
}

type Group = 'component' | 'deps' | 'helpers' | 'core'
const GROUP_KEYS: Record<Group, string> = {
  component: 'copy.groupComponent',
  deps: 'copy.groupDeps',
  helpers: 'copy.groupHelpers',
  core: 'copy.groupCore',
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
  children,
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
  const locale = useLocale()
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
          announce(t('copy.copiedWhat', locale, { what: label }))
          clearTimeout(timer.current)
          timer.current = setTimeout(() => setDone(false), 2000)
        } catch {
          announce(t('copy.failed', locale))
        }
      }}
    >
      {done ? t('copy.copied', locale) : (children ?? t('copy.copy', locale))}
    </button>
  )
}

/** One file: its path, a copy button and the code on demand. */
function FileRow({ row, announce }: { row: Row; announce: Announce }) {
  const locale = useLocale()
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
              label={t('copy.copyFile', locale, { file: row.target })}
              getText={() => row.load()}
              announce={announce}
            />
          </span>
        </summary>
        {open ? (
          <Source
            language={row.target.endsWith('.css') ? 'css' : 'tsx'}
            code={code ?? t('copy.loading', locale)}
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
  const locale = useLocale()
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
      <h3>{t('styles.heading', locale)}</h3>
      <p style={{ fontSize: 14 }}>
        <Rich
          text={t('styles.intro', locale, {
            path: `${DEFAULT_DIR}/${STYLES}`,
            size: kb ? t('styles.size', locale, { kb }) : '',
          })}
        />
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '8px 0' }}>
        <CopyButton
          label={t('styles.copyLabel', locale, { file: STYLES })}
          getText={loadStylesheet}
          announce={announce}
          primary
        >
          {t('styles.copy', locale)}
        </CopyButton>
        <button
          type="button"
          style={button()}
          aria-label={t('styles.downloadLabel', locale, { file: STYLES.split('/').pop()! })}
          onClick={async () => {
            download('liquid-glass.css', await loadStylesheet())
            announce(t('styles.downloaded', locale, { file: 'liquid-glass.css' }))
          }}
        >
          {t('styles.download', locale, { file: 'liquid-glass.css' })}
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
        <Rich text={t('styles.why', locale)} />
      </p>
    </div>
  )
}

/**
 * The "Source / copy the code" block of every component docs page, in two tabs like shadcn/ui's:
 * "Command line" (the shadcn registry URL and namespace, and this library's own CLI) and "Manual" (every
 * file the CLI's `add` copies, with a copy button each and one for all of them, and the npm
 * install command). Driven by cli/manifest.json, so it never needs editing per page.
 */
export function CopySource() {
  const locale = useLocale()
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
    const add = (i: ManifestItem, group: Group | ((target: string) => Group)) => {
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
    add(item, isCore ? 'core' : 'component')
    for (const i of items) {
      if (i.name === item.name || i.kind === 'core') continue
      add(i, i.kind === 'component' ? 'deps' : 'helpers')
    }
    if (!isCore) {
      const core = items.find((i) => i.kind === 'core')
      if (core) add(core, () => 'core')
    }
    const own = npmDeps(items.filter((i) => i.kind !== 'core'))
    const all = npmDeps(items)
    return { item, isCore, rows, items, own, all }
  }, [folder])

  if (!folder || !data) return null
  const { item, isCore, rows, items, own, all } = data
  const shown = rows.filter((r) => withCore || r.group !== 'core')
  const groupOrder: Group[] = ['component', 'deps', 'helpers', 'core']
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
      <h3>liquid-glass-elements CLI</h3>
      <p>
        <Rich text={t('copy.ownCli', locale, { styles: STYLES })} />
      </p>
      <Source language="bash" code={`${CLI} ${cliName}`} dark />
      {isCore ? null : (
        <p style={{ fontSize: 14 }}>
          <Rich text={t('copy.ownCliFirst', locale, { cli: CLI })} />
        </p>
      )}
      <h3>{t('copy.shadcnHeading', locale)}</h3>
      <p>
        <Rich
          text={t('copy.shadcnIntro', locale, {
            others: others.length
              ? t('copy.othersList', locale, {
                  list: others.map((c) => c.name).join(t('copy.listSep', locale)),
                })
              : '',
          })}
        />
      </p>
      <Source language="bash" code={`npx shadcn@latest add ${registryUrl}`} dark />
      <p style={{ fontSize: 14 }}>
        <Rich text={t('copy.shadcnWhere', locale, { styles: STYLES, ownFiles })} />
      </p>
      <h4>{t('copy.namespaceHeading', locale)}</h4>
      <p>
        <Rich text={t('copy.namespaceIntro', locale, { ns: NAMESPACE })} />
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
    </div>
  )

  const manualPanel = (
    <div>
      <p>
        <Rich text={t('copy.manualIntro', locale, { count: ordered.length, dir: DEFAULT_DIR })} />
      </p>
      <div style={box}>
        <StylesSetup />
        <h3>{t('copy.filesHeading', locale)}</h3>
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
            label={t('copy.copyAllLabel', locale, { count: ordered.length })}
            getText={copyAll}
            announce={announce}
            primary
          >
            {t('copy.copyAll', locale)}
          </CopyButton>
          {!isCore ? (
            <label style={{ fontSize: 14 }}>
              <input
                type="checkbox"
                checked={withCore}
                onChange={(e) => setWithCore(e.target.checked)}
              />{' '}
              {t('copy.withCore', locale)}
            </label>
          ) : null}
        </div>
        {others.length ? (
          <p style={{ fontSize: 14, margin: '4px 0' }}>
            {t('copy.usesPrefix', locale)}
            {others.map((c, i) => (
              <span key={c.name}>
                {i ? t('copy.listSep', locale) : ''}
                {links.byFolder[c.name] ? (
                  <a href={docsHref(links.byFolder[c.name])} target="_top">
                    {c.name}
                  </a>
                ) : (
                  c.name
                )}
              </span>
            ))}
            {t('copy.usesSuffix', locale)}
          </p>
        ) : null}
        {groups.map((g) => (
          <div key={g.name}>
            <h3>
              {t(GROUP_KEYS[g.name], locale)}{' '}
              <span style={{ opacity: 0.6, fontWeight: 400 }}>({g.rows.length})</span>
            </h3>
            <ul style={{ padding: 0, margin: 0 }} aria-label={t(GROUP_KEYS[g.name], locale)}>
              {g.rows.map((r) => (
                <FileRow key={r.key} row={r} announce={announce} />
              ))}
            </ul>
          </div>
        ))}
        <h3>{t('copy.npmHeading', locale)}</h3>
        {install ? (
          <>
            <Source language="bash" code={install} dark />
            <CopyButton
              label={t('copy.copyInstallLabel', locale)}
              getText={() => install}
              announce={announce}
            >
              {t('copy.copyInstall', locale)}
            </CopyButton>
          </>
        ) : (
          <p>{t('copy.noDeps', locale)}</p>
        )}
        {isCore || withCore ? (
          <p style={{ fontSize: 14, opacity: 0.85 }}>
            {t('copy.reactNote', locale)}
            {links.guide ? (
              <>
                {' '}
                <Rich text={t('copy.fullSteps', locale, { guide: docsHref(links.guide) })} />
              </>
            ) : null}
          </p>
        ) : null}
      </div>
    </div>
  )

  return (
    <section>
      <h2 id="copy-source">{t('copy.heading', locale)}</h2>
      <Tabs
        label={t('copy.tabs', locale)}
        tabs={[
          { id: 'cli', label: t('copy.tabCli', locale), panel: commandPanel },
          { id: 'manual', label: t('copy.tabManual', locale), panel: manualPanel },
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
