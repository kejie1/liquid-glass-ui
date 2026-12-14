'use client'
import * as AvatarPrimitive from '@radix-ui/react-avatar'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { initialsOf } from './initials'

export interface AvatarProps extends ComponentPropsWithoutRef<typeof AvatarPrimitive.Root> {
  /** Image URL; without one, or when it fails to load, the initials of `name` (or `fallback`) show. */
  src?: string
  /** Person's name: the accessible label and the source of the initials. */
  name?: string
  /** Alternative text of the image; defaults to `name`. */
  alt?: string
  /** Overrides the initials. */
  fallback?: ReactNode
  /** Size: `sm`, `md` (the default), `lg` or `xl`. */
  size?: 'sm' | 'md' | 'lg' | 'xl'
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
      className={cx('lg-avatar', `lg-avatar-${size}`, className)}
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

export { initialsOf } from './initials'
