import { clsx, type ClassValue } from 'clsx'

/**
 * Joins class names for the components' own markup: `clsx`, then duplicates dropped (first
 * occurrence kept, so the caller's `className` stays last). No tailwind-merge: the components'
 * classes are `lg-*` classes styled by the library's CSS, never Tailwind utilities, so there is
 * nothing for it to resolve, and leaving it out keeps it (about 29 kB minified) out of every
 * app that imports a component. The public `cn()` still runs tailwind-merge for your own markup.
 */
export function cx(...inputs: ClassValue[]): string {
  const joined = clsx(inputs)
  if (!joined.includes(' ')) return joined
  return [...new Set(joined.split(/\s+/).filter(Boolean))].join(' ')
}
