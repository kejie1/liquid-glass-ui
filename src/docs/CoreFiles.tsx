import manifestJson from '../../cli/manifest.json'
import type { Manifest } from '../../cli/lib/transform.mjs'
import { T } from '../../.storybook/i18n'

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
        <T k="core.npm" />
        {Object.entries(core.npm).map(([n, v], i) => (
          <span key={n}>
            {i ? ', ' : ''}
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
