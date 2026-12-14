import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react'
import { cx } from '../../lib/cx'

const len = (v: number | string | undefined) => (typeof v === 'number' ? `${v}px` : v)

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * `text` is one line of body text; `circle` an avatar; `rect` anything else.
   * @default 'rect'
   */
  shape?: 'rect' | 'text' | 'circle'
  /** 宽度：数字按 px，也可以是 CSS 长度。 */
  width?: number | string
  /** 高度：数字按 px，也可以是 CSS 长度。 */
  height?: number | string
  /** Corner radius; defaults by shape. */
  radius?: number | string
  /**
   * Turn the shimmer off (it is always off with Reduce Motion).
   * @default true
   */
  animate?: boolean
}

/**
 * A placeholder in the shape of content that is loading: a soft fill with a slow shimmer,
 * like SwiftUI's redacted placeholders. Decorative (`aria-hidden`): mark the region that is
 * loading with `aria-busy="true"` and give it a name or a status message.
 */
export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  { shape = 'rect', width, height, radius, animate = true, className, style, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cx('lg-skeleton', className)}
      data-shape={shape}
      data-animate={animate ? '' : undefined}
      style={
        {
          width: len(width),
          height: len(height),
          borderRadius: len(radius),
          ...style,
        } as CSSProperties
      }
      {...props}
    />
  )
})

export interface SkeletonTextProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Number of lines; the last one is shorter.
   * @default 3
   */
  lines?: number
  /** 是否播放闪烁动画，默认 `true`；减少动态效果时自动关闭。 */
  animate?: boolean
}

/** A paragraph of text-line skeletons. */
export const SkeletonText = forwardRef<HTMLSpanElement, SkeletonTextProps>(function SkeletonText(
  { lines = 3, animate = true, className, ...props },
  ref,
) {
  return (
    <span ref={ref} aria-hidden="true" className={cx('lg-skeleton-text', className)} {...props}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton
          key={i}
          shape="text"
          animate={animate}
          width={i === lines - 1 && lines > 1 ? '62%' : undefined}
        />
      ))}
    </span>
  )
})
