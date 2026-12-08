import * as DialogPrimitive from '@radix-ui/react-dialog'
import {
  forwardRef,
  useRef,
  type ButtonHTMLAttributes,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { cn } from '../../lib/cn'
import { mergeRefs } from '../../lib/merge-refs'
import { GlassSurface } from '../GlassSurface'

export const ActionSheet = DialogPrimitive.Root
export const ActionSheetTrigger = DialogPrimitive.Trigger

export interface ActionSheetContentProps extends Omit<
  ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
  'title'
> {
  /** Short title above the actions. Without it a hidden "Actions" names the dialog. */
  title?: ReactNode
  /** One line explaining the choice, e.g. what will be deleted. */
  message?: ReactNode
  /** Label of the separate cancel button. */
  cancelLabel?: ReactNode
  /** Accessible name when there is no visible title. */
  label?: string
}

/**
 * A set of choices tied to an action, rising from the bottom: a glass group of actions with
 * an optional title and message, and a separate Cancel below it.
 */
export const ActionSheetContent = forwardRef<HTMLDivElement, ActionSheetContentProps>(
  function ActionSheetContent(
    {
      className,
      title,
      message,
      cancelLabel = 'Cancel',
      label = 'Actions',
      children,
      onOpenAutoFocus,
      ...props
    },
    ref,
  ) {
    const contentRef = useRef<HTMLDivElement>(null)
    return (
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="lg-overlay lg-sheet-overlay lg-actionsheet-overlay" />
        <DialogPrimitive.Content
          ref={mergeRefs(ref, contentRef)}
          className={cn('lg-actionsheet', className)}
          onOpenAutoFocus={(event) => {
            onOpenAutoFocus?.(event)
            if (event.defaultPrevented) return
            // Focus the sheet, not its first action, so no choice looks pre-selected; Tab
            // still walks the actions and Escape cancels.
            event.preventDefault()
            contentRef.current?.focus()
          }}
          {...(message ? {} : { 'aria-describedby': undefined })}
          {...props}
        >
          <GlassSurface
            radius="sheet"
            material="thick"
            elevation="float"
            specular="edge"
            className="lg-actionsheet-group"
          >
            {title || message ? (
              <div className="lg-actionsheet-header">
                {title ? (
                  <DialogPrimitive.Title className="lg-actionsheet-title">
                    {title}
                  </DialogPrimitive.Title>
                ) : (
                  <DialogPrimitive.Title className="lg-sr-only">{label}</DialogPrimitive.Title>
                )}
                {message ? (
                  <DialogPrimitive.Description className="lg-actionsheet-message">
                    {message}
                  </DialogPrimitive.Description>
                ) : null}
              </div>
            ) : (
              <DialogPrimitive.Title className="lg-sr-only">{label}</DialogPrimitive.Title>
            )}
            <div className="lg-actionsheet-actions">{children}</div>
          </GlassSurface>
          <GlassSurface
            radius="sheet"
            material="thick"
            elevation="float"
            specular="edge"
            className="lg-actionsheet-group lg-actionsheet-cancel-group"
          >
            <DialogPrimitive.Close className="lg-actionsheet-action lg-actionsheet-cancel">
              {cancelLabel}
            </DialogPrimitive.Close>
          </GlassSurface>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    )
  },
)

export interface ActionSheetActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `destructive` draws the action red, for deleting or discarding. */
  tone?: 'default' | 'destructive'
  /** Leading glyph. */
  icon?: ReactNode
}

/** One choice. Choosing it closes the sheet after its onClick runs. */
export const ActionSheetAction = forwardRef<HTMLButtonElement, ActionSheetActionProps>(
  function ActionSheetAction({ className, tone = 'default', icon, children, ...props }, ref) {
    return (
      <DialogPrimitive.Close
        ref={ref}
        className={cn('lg-actionsheet-action', className)}
        data-tone={tone}
        {...props}
      >
        {icon ? (
          <span className="lg-actionsheet-icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        {children}
      </DialogPrimitive.Close>
    )
  },
)
