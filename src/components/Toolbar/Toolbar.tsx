import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { GlassSurface } from '../GlassSurface'

export const Toolbar = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function Toolbar(
  { className, ...props },
  ref,
) {
  return (
    <GlassSurface
      ref={ref}
      role="toolbar"
      radius="pill"
      elevation="float"
      material="clear"
      specular="pointer"
      className={cx('lg-toolbar', className)}
      {...props}
    />
  )
})

export interface ToolbarButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** The icon (an SVG); takes the text colour. */
  icon?: ReactNode
}

export const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  function ToolbarButton({ className, icon, children, type = 'button', ...props }, ref) {
    return (
      <button ref={ref} type={type} className={cx('lg-toolbar-btn', className)} {...props}>
        {icon}
        {children}
      </button>
    )
  },
)

export function ToolbarSeparator() {
  return <span className="lg-toolbar-sep" role="separator" />
}
