'use client'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import {
  createContext,
  forwardRef,
  useContext,
  type ComponentPropsWithoutRef,
  type HTMLAttributes,
} from 'react'
import { cx } from '../../lib/cx'
import { GlassSurface } from '../GlassSurface'
import { ignoreToastTarget } from '../../lib/toast-guard'
import { usePortalContainer } from '../../theme'

type Appearance = 'alert' | 'sheet'
const AppearanceContext = createContext<Appearance>('alert')

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close

export interface DialogContentProps extends ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> {
  /**
   * Look: `alert`, a small centred alert (the default), or `sheet`, a larger content panel. An
   * `alert` asks for a decision, so, as on iOS and macOS, a click or tap outside does not close
   * it: only its actions or `Esc` (which acts as Cancel) do. A `sheet` also closes from outside.
   */
  appearance?: Appearance
}

export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(
  { className, children, appearance = 'alert', onPointerDownOutside, onInteractOutside, ...props },
  ref,
) {
  // An alert waits for an answer: a click outside must not count as one.
  const alert = appearance === 'alert'
  return (
    <DialogPrimitive.Portal container={usePortalContainer()}>
      <DialogPrimitive.Overlay className="lg-overlay" />
      <DialogPrimitive.Content
        ref={ref}
        className={cx('lg-dialog', appearance === 'sheet' && 'lg-dialog-sheet', className)}
        // Focus the dialog itself, not its first button, so opening it with a pointer does not
        // paint a focus ring on "Cancel". Keyboard users still Tab into the actions.
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          ;(event.currentTarget as HTMLElement | null)?.focus()
        }}
        onPointerDownOutside={(event) => {
          onPointerDownOutside?.(event)
          ignoreToastTarget(event)
          if (alert) event.preventDefault()
        }}
        onInteractOutside={(event) => {
          onInteractOutside?.(event)
          ignoreToastTarget(event)
          if (alert) event.preventDefault()
        }}
        {...props}
      >
        <AppearanceContext.Provider value={appearance}>
          <GlassSurface
            radius={appearance === 'sheet' ? 'sheet' : 'card'}
            elevation="float"
            material="thick"
            specular="edge"
            className={appearance === 'alert' ? 'lg-alert' : undefined}
          >
            {children}
          </GlassSurface>
        </AppearanceContext.Provider>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
})

export const DialogHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function DialogHeader({ className, ...props }, ref) {
    const appearance = useContext(AppearanceContext)
    return (
      <div
        ref={ref}
        className={cx(appearance === 'alert' ? 'lg-alert-body' : 'lg-sheet-body', className)}
        {...props}
      />
    )
  },
)

export const DialogTitle = forwardRef<
  HTMLHeadingElement,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(function DialogTitle({ className, ...props }, ref) {
  const appearance = useContext(AppearanceContext)
  return (
    <DialogPrimitive.Title
      ref={ref}
      className={cx(appearance === 'alert' ? 'lg-alert-title' : 'lg-sheet-title', className)}
      {...props}
    />
  )
})

export const DialogDescription = forwardRef<
  HTMLParagraphElement,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(function DialogDescription({ className, ...props }, ref) {
  const appearance = useContext(AppearanceContext)
  return (
    <DialogPrimitive.Description
      ref={ref}
      className={cx(
        appearance === 'alert' ? 'lg-alert-description' : 'lg-sheet-description',
        className,
      )}
      {...props}
    />
  )
})

export const DialogFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function DialogFooter({ className, ...props }, ref) {
    const appearance = useContext(AppearanceContext)
    return (
      <div
        ref={ref}
        className={cx(appearance === 'alert' ? 'lg-alert-actions' : 'lg-card-footer', className)}
        {...props}
      />
    )
  },
)

export interface DialogActionProps extends ComponentPropsWithoutRef<typeof DialogPrimitive.Close> {
  /**
   * Button tone: `default`, `prominent` (accent, the main action) or `destructive` (red, a
   * dangerous action).
   */
  tone?: 'default' | 'prominent' | 'destructive'
}

export const DialogAction = forwardRef<HTMLButtonElement, DialogActionProps>(function DialogAction(
  { className, tone = 'default', ...props },
  ref,
) {
  return (
    <DialogPrimitive.Close
      ref={ref}
      data-tone={tone}
      className={cx('lg-alert-action', className)}
      {...props}
    />
  )
})
