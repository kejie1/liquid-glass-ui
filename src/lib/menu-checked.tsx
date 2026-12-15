'use client'
import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useState,
  type ReactNode,
} from 'react'

type Checked = boolean | 'indeterminate'

// A menu's items unmount every time it closes, so an uncontrolled checkbox item cannot keep its
// state in itself. The menu root holds it instead, keyed by the item's text (`textValue`, or the
// text of its children), so it survives closing and reopening.
const Store = createContext<Map<string, Checked> | null>(null)

export function MenuCheckedStore({ children }: { children?: ReactNode }) {
  const [store] = useState(() => new Map<string, Checked>())
  return <Store.Provider value={store}>{children}</Store.Provider>
}

/** The plain text of a React node, for keying an item when it has no `textValue`. */
export function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children)
  return Children.toArray(node as ReactNode)
    .map((child) => (typeof child === 'string' ? child : ''))
    .join('')
}

/**
 * `checked` when it is given (controlled); otherwise state that starts at `defaultChecked` and
 * lives in the nearest menu root, under `key`. `onCheckedChange` fires in both modes.
 */
export function useMenuChecked(
  checked: Checked | undefined,
  defaultChecked: Checked,
  onCheckedChange: ((checked: boolean) => void) | undefined,
  key: string,
) {
  const store = useContext(Store)
  const [own, setOwn] = useState<Checked>(() =>
    key && store?.has(key) ? store.get(key)! : defaultChecked,
  )
  const controlled = checked !== undefined
  const set = (next: boolean) => {
    if (!controlled) {
      setOwn(next)
      if (key) store?.set(key, next)
    }
    onCheckedChange?.(next)
  }
  return [controlled ? checked : own, set] as const
}
