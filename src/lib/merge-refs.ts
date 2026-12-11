import type { MutableRefObject, Ref } from 'react'

export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue
      if (typeof ref === 'function') ref(node)
      // React 18's types make RefObject.current read-only; the object is ours to set.
      else (ref as MutableRefObject<T | null>).current = node
    }
  }
}
