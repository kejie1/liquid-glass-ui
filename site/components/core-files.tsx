import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Files, File, Folder } from 'fumadocs-ui/components/files'

interface Manifest {
  items: Record<string, { files: { path: string; target: string }[] }>
  styles?: { entry: string }
}

/** The core item's files (cli/manifest.json), as the copy targets under the components dir. */
export function CoreFiles({ lang = 'en' }: { lang?: 'en' | 'zh' }) {
  const manifest = JSON.parse(
    readFileSync(join(process.cwd(), '..', 'cli/manifest.json'), 'utf8'),
  ) as Manifest
  const targets = [
    ...manifest.items.core.files.map((f) => f.target),
    manifest.styles?.entry ?? 'styles/liquid-glass.css',
  ].sort()
  const tree = new Map<string, string[]>()
  for (const t of targets) {
    const [dir, ...rest] = t.split('/')
    const key = rest.length ? dir : ''
    tree.set(key, [...(tree.get(key) ?? []), rest.length ? rest.join('/') : dir])
  }
  return (
    <Files>
      <Folder name="liquid-glass" defaultOpen>
        {[...tree].map(([dir, names]) =>
          dir ? (
            <Folder key={dir} name={dir}>
              {names.map((n) => (
                <File key={n} name={n} />
              ))}
            </Folder>
          ) : (
            names.map((n) => <File key={n} name={n} />)
          ),
        )}
      </Folder>
      <p className="sr-only">{lang === 'zh' ? '核心文件清单' : 'Core files'}</p>
    </Files>
  )
}
