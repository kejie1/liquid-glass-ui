import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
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
      material="regular"
      specular="pointer"
      className={cn('lg-toolbar', className)}
      {...props}
    />
  )
})

export interface ToolbarButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode
}

export const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  function ToolbarButton({ className, icon, children, type = 'button', ...props }, ref) {
    return (
      <button ref={ref} type={type} className={cn('lg-toolbar-btn', className)} {...props}>
        {icon}
        {children}
      </button>
    )
  },
)

export function ToolbarSeparator() {
  return <span className="lg-toolbar-sep" role="separator" />
}
