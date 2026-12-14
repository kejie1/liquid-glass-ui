import { ArgTypes, Controls, Source, useOf } from '@storybook/addon-docs/blocks'
import { LIVE_PAGES } from './arg-docs'
import { A11Y_NOTES } from './a11y-notes'

const CLI = 'npx liquid-glass-elements@latest'
const REGISTRY = 'https://kejie1.github.io/liquid-glass-ui/r'
// GlassSurface is part of the core files (the CLI's `init`, the registry's base item).
const CORE_FOLDER = 'GlassSurface'

// Each component folder's public exports, read from its index.ts.
const indexes = import.meta.glob('/src/components/*/index.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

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

/** Install and import: the npm package and the copy-paste command, for this component. */
export function Usage() {
  const meta = useOf('meta')
  const folder = folderOf(String((meta.preparedMeta.parameters as { fileName?: string }).fileName))
  const names = folder ? exportsOf(folder) : []
  if (!folder || !names.length) return null
  return (
    <section>
      <h2 id="usage">安装与引入</h2>
      <p>
        <strong>npm 包</strong>：装一次，样式在应用入口引入一次。
      </p>
      <Source
        language="tsx"
        dark
        code={`npm install liquid-glass-elements\n\n// 应用入口，只需一次\nimport 'liquid-glass-elements/styles.css'\n\n${importLine(names)}`}
      />
      <p>
        <strong>复制源码</strong>：不装包，把这个组件和它依赖的文件复制进项目，样式是唯一的{' '}
        <code>styles/liquid-glass.css</code>（详见页面下方的“源码 / 复制代码”和
        <a href="./?path=/docs/开始使用-手动安装（复制代码）--docs" target="_top">
          手动安装
        </a>
        ）。用自带的 CLI：
      </p>
      <Source
        language="bash"
        dark
        code={
          folder === CORE_FOLDER
            ? `${CLI} init --css src/index.css`
            : `${CLI} init --css src/index.css   # 第一次：核心文件和样式\n${CLI} add ${cliName(folder)}`
        }
      />
      <p>或者在 shadcn 项目里（Tailwind v4，shadcn CLI 4.7+）用 registry：</p>
      <Source
        language="bash"
        dark
        code={`npx shadcn@latest add ${REGISTRY}/${folder === CORE_FOLDER ? 'liquid-glass' : cliName(folder)}.json`}
      />
    </section>
  )
}

/** The "无障碍" section: what the component handles and what the caller still has to do. */
export function A11yNotes() {
  const meta = useOf('meta')
  const folder = folderOf(String((meta.preparedMeta.parameters as { fileName?: string }).fileName))
  const notes = folder ? A11Y_NOTES[folder] : undefined
  if (!notes?.length) return null
  return (
    <section>
      <h2 id="a11y">无障碍</h2>
      <ul>
        {notes.map((n) => (
          <li key={n}>{renderInline(n)}</li>
        ))}
      </ul>
      <p>
        系统偏好（降低透明度、增强对比度、减弱动态效果）和键盘的通用说明见
        <a href="./?path=/docs/开始使用-无障碍--docs" target="_top">
          无障碍
        </a>
        。
      </p>
    </section>
  )
}

/** `code` spans only; the notes are plain sentences. */
function renderInline(text: string) {
  return text
    .split(/(`[^`]+`)/g)
    .map((part, i) => (part.startsWith('`') ? <code key={i}>{part.slice(1, -1)}</code> : part))
}

/** The props table: with editable controls where the primary example is driven by them. */
export function Props() {
  const meta = useOf('meta')
  const live = LIVE_PAGES.has(meta.preparedMeta.title.split('/').pop() ?? '')
  return (
    <section>
      <h2 id="props">属性</h2>
      {live ? (
        <p>改动下面的控件，上方的示例会实时更新。有多个子组件的页面，用表格上方的标签页切换。</p>
      ) : (
        <p>
          有多个子组件的页面，用表格上方的标签页切换。其余的 HTML 属性（<code>className</code>、
          <code>style</code>、<code>aria-*</code> 等）和 <code>ref</code> 会传给底层元素。
        </p>
      )}
      {live ? <Controls /> : <ArgTypes />}
    </section>
  )
}
