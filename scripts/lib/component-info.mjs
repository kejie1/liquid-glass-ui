// What the docs say about each component: the Storybook title (group and name), from its stories
// file, and the description shown at the top of its docs page, from i18n/components.json (English;
// the Chinese is beside it). The registry and llms.txt read it from here, so they say what the
// docs say.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'

function stringOf(node) {
  if (!node) return undefined
  if (ts.isStringLiteralLike(node)) return node.text
  if (ts.isTemplateExpression(node)) return undefined
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const a = stringOf(node.left)
    const b = stringOf(node.right)
    return a !== undefined && b !== undefined ? a + b : undefined
  }
  if (ts.isParenthesizedExpression(node)) return stringOf(node.expression)
  // ['line', '', 'line'].join('\n')
  if (
    ts.isCallExpression(node) &&
    ts.isPropertyAccessExpression(node.expression) &&
    node.expression.name.text === 'join' &&
    ts.isArrayLiteralExpression(node.expression.expression)
  ) {
    const sep = node.arguments[0] ? stringOf(node.arguments[0]) : ','
    const parts = node.expression.expression.elements.map(stringOf)
    return sep !== undefined && parts.every((p) => p !== undefined) ? parts.join(sep) : undefined
  }
  return undefined
}

/** The JSDoc text of the component's own declaration, `src/components/<F>/<F>.tsx`. */
function jsdocOf(root, folder) {
  const file = join(root, 'src/components', folder, `${folder}.tsx`)
  if (!existsSync(file)) return ''
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
  for (const n of sf.statements) {
    const names = ts.isVariableStatement(n)
      ? n.declarationList.declarations.map((d) => d.name.getText())
      : (ts.isFunctionDeclaration(n) || ts.isClassDeclaration(n)) && n.name
        ? [n.name.text]
        : []
    if (!names.includes(folder)) continue
    const doc = n.jsDoc?.at(-1)
    if (doc) return ts.getTextOfJSDocComment(doc.comment) ?? ''
  }
  return ''
}

function prop(obj, name) {
  if (!obj || !ts.isObjectLiteralExpression(obj)) return undefined
  const p = obj.properties.find((x) => ts.isPropertyAssignment(x) && x.name.getText() === name)
  return p?.initializer
}

/** `{ group, title, description }` for one component folder, from `<Folder>.stories.tsx`. */
export function componentInfo(root, folder) {
  const file = join(root, 'src/components', folder, `${folder}.stories.tsx`)
  const info = { group: undefined, title: folder, description: '' }
  if (!existsSync(file)) return info
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
  let meta
  sf.forEachChild((n) => {
    if (!ts.isVariableStatement(n)) return
    for (const d of n.declarationList.declarations) {
      if (d.name.getText() !== 'meta' || !d.initializer) continue
      let init = d.initializer
      while (ts.isSatisfiesExpression(init) || ts.isAsExpression(init)) init = init.expression
      meta = init
    }
  })
  const title = stringOf(prop(meta, 'title'))
  if (title) {
    const [group, ...rest] = title.split('/')
    info.group = rest.length ? group : undefined
    info.title = rest.length ? rest.join('/') : group
  }
  const texts = join(root, 'i18n/components.json')
  const described = existsSync(texts)
    ? JSON.parse(readFileSync(texts, 'utf8'))[folder]?.en
    : undefined
  info.description = (described ?? jsdocOf(root, folder)).trim()
  return info
}

/** The first paragraph of a description, on one line (what a list or a registry item shows). */
export function summaryOf(description) {
  return (description.split(/\n\s*\n/)[0] ?? '').replace(/\s*\n\s*/g, ' ').trim()
}
