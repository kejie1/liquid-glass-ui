import manifestJson from '../../cli/manifest.json'
import { Source } from '@storybook/addon-docs/blocks'
import { stylesBlock, type Manifest } from '../../cli/lib/transform.mjs'

const manifest = manifestJson as Manifest

/** The core files, read from cli/manifest.json so the guide never goes stale. */
export function CoreFiles() {
  const core = manifest.items.core
  return (
    <>
      <ul>
        {core.files.map((f) => (
          <li key={f.path}>
            <code>{f.target}</code> ← <code>{f.path}</code>
          </li>
        ))}
      </ul>
      <p>
        npm 依赖：
        {Object.entries(core.npm).map(([n, v], i) => (
          <span key={n}>
            {i ? '、' : ''}
            <code>
              {n}@{v}
            </code>
          </span>
        ))}
      </p>
    </>
  )
}

export function ComponentCount() {
  return <>{Object.values(manifest.items).filter((i) => i.kind === 'component').length}</>
}

/** The styles entry for the core alone, from the manifest's cascade order. */
export function StylesEntry() {
  const core = new Set(manifest.items.core.files.map((f) => f.target))
  if (!manifest.styles) return null
  return <Source language="css" code={stylesBlock(manifest, (t) => core.has(t))} dark />
}
