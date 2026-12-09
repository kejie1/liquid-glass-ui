import * as AvatarPrimitive from '@radix-ui/react-avatar'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface AvatarProps extends ComponentPropsWithoutRef<typeof AvatarPrimitive.Root> {
  src?: string
  /** Person's name: the accessible label and the source of the initials. */
  name?: string
  alt?: string
  /** Overrides the initials. */
  fallback?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff]/

/** "Jony Appleseed" → "JA"; CJK names show their first character, "李雷" → "李". */
export function initialsOf(name: string) {
  const trimmed = name.trim()
  if (!trimmed) return ''
  if (CJK.test(trimmed[0])) return trimmed[0]
  const words = trimmed.split(/\s+/)
  const first = words[0][0] ?? ''
  const last = words.length > 1 ? (words[words.length - 1][0] ?? '') : ''
  return (first + last).toUpperCase()
}

function PersonGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <circle cx="12" cy="9.2" r="4.2" />
      <path d="M4.2 21c.9-4.1 4-6.4 7.8-6.4s6.9 2.3 7.8 6.4Z" />
    </svg>
  )
}

/**
 * Content, not chrome: Apple keeps glass out of the content layer, so an avatar is a plain
 * picture with a hairline inner edge. Without a picture it shows initials on the iOS
 * Contacts grey gradient.
 */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { className, src, name, alt, fallback, size = 'md', ...props },
  ref,
) {
  const initials = name ? initialsOf(name) : ''
  return (
    <AvatarPrimitive.Root
      ref={ref}
      // A picture names itself through its alt text. Initials or a glyph are named by `name`;
      // with neither there is nothing to announce, so the avatar is decorative.
      role={src || !name ? undefined : 'img'}
      aria-label={src || !name ? undefined : name}
      aria-hidden={!src && !name ? true : undefined}
      className={cn('lg-avatar', `lg-avatar-${size}`, className)}
      {...props}
    >
      {src ? (
        <AvatarPrimitive.Image className="lg-avatar-img" src={src} alt={alt ?? name ?? ''} />
      ) : null}
      <AvatarPrimitive.Fallback
        className="lg-avatar-fallback"
        delayMs={src ? 400 : undefined}
        aria-hidden="true"
      >
        {fallback ?? (initials || <PersonGlyph />)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  )
})
