import * as ToastPrimitive from '@radix-ui/react-toast'
import {
  forwardRef,
  type ComponentProps,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { cn } from '../../lib/cn'
import { GlassSurface } from '../GlassSurface'

/** Banners swipe up to dismiss, the direction they arrived from. */
export function ToastProvider({
  swipeDirection = 'up',
  ...props
}: ComponentProps<typeof ToastPrimitive.Provider>) {
  return <ToastPrimitive.Provider swipeDirection={swipeDirection} {...props} />
}

export const ToastViewport = forwardRef<
  HTMLOListElement,
  ComponentPropsWithoutRef<typeof ToastPrimitive.Viewport>
>(function ToastViewport({ className, ...props }, ref) {
  return (
    <ToastPrimitive.Viewport ref={ref} className={cn('lg-toast-viewport', className)} {...props} />
  )
})

export interface ToastProps extends ComponentPropsWithoutRef<typeof ToastPrimitive.Root> {
  /** Leading glyph or app icon. */
  icon?: ReactNode
}

/**
 * A notification banner: glass over the page, dropped in from the top. Each toast is its own
 * surface in a column, so none of them sits on top of another and loses the page behind it.
 */
export const Toast = forwardRef<HTMLLIElement, ToastProps>(function Toast(
  { className, children, icon, ...props },
  ref,
) {
  return (
    <ToastPrimitive.Root ref={ref} className={cn('lg-toast', className)} {...props}>
      <GlassSurface
        radius="card"
        elevation="float"
        material="thick"
        specular="edge"
        className="lg-toast-panel"
      >
        {icon ? (
          <span className="lg-toast-icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        {children}
      </GlassSurface>
    </ToastPrimitive.Root>
  )
})

export const ToastTitle = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof ToastPrimitive.Title>
>(function ToastTitle({ className, ...props }, ref) {
  return <ToastPrimitive.Title ref={ref} className={cn('lg-toast-title', className)} {...props} />
})

export const ToastDescription = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof ToastPrimitive.Description>
>(function ToastDescription({ className, ...props }, ref) {
  return (
    <ToastPrimitive.Description
      ref={ref}
      className={cn('lg-toast-description', className)}
      {...props}
    />
  )
})

export const ToastAction = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof ToastPrimitive.Action>
>(function ToastAction({ className, ...props }, ref) {
  return <ToastPrimitive.Action ref={ref} className={cn('lg-toast-action', className)} {...props} />
})

export const ToastClose = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof ToastPrimitive.Close>
>(function ToastClose({ className, children, ...props }, ref) {
  return (
    <ToastPrimitive.Close
      ref={ref}
      aria-label="Close"
      className={cn('lg-toast-close', className)}
      {...props}
    >
      {children ?? (
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="m4.5 4.5 7 7m0-7-7 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      )}
    </ToastPrimitive.Close>
  )
})
