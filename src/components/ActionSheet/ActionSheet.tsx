'use client'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useRef,
  useSyncExternalStore,
  type ButtonHTMLAttributes,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { cx } from '../../lib/cx'
import { mergeRefs } from '../../lib/merge-refs'
import { GlassSurface } from '../GlassSurface'
import { PopoverPanel } from '../Popover/PopoverPanel'
import { ignoreToastTarget } from '../../lib/toast-guard'
import { usePortalContainer } from '../../theme'

/** Width from which an `auto` action sheet becomes a popover anchored to its trigger. */
const WIDE_QUERY = '(min-width: 768px)'

function subscribeWide(callback: () => void) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
  const query = window.matchMedia(WIDE_QUERY)
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}
function useWide() {
  return useSyncExternalStore(
    subscribeWide,
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia(WIDE_QUERY).matches,
    () => false,
  )
}

const PresentationContext = createContext<'sheet' | 'popover'>('sheet')

export interface ActionSheetProps {
  /** Whether the sheet is open (controlled). Pair with `onOpenChange`. */
  open?: boolean
  /** Whether it starts open (uncontrolled). */
  defaultOpen?: boolean
  /** Called with the new open state when it opens or closes. */
  onOpenChange?: (open: boolean) => void
  /**
   * `sheet` rises from the bottom with a separate Cancel button, as on iPhone. `popover` is the
   * iPad form: the same choices in a glass panel with a tail, anchored to the trigger and
   * dismissed by tapping outside. `auto` (default) picks `popover` from 768px wide up.
   */
  presentation?: 'auto' | 'sheet' | 'popover'
  /** The parts: `ActionSheetTrigger`, `ActionSheetContent` and so on. */
  children?: ReactNode
}

export function ActionSheet({ presentation = 'auto', children, ...props }: ActionSheetProps) {
  const wide = useWide()
  const mode = presentation === 'auto' ? (wide ? 'popover' : 'sheet') : presentation
  return (
    <PresentationContext.Provider value={mode}>
      {mode === 'popover' ? (
        <PopoverPrimitive.Root {...props}>{children}</PopoverPrimitive.Root>
      ) : (
        <DialogPrimitive.Root {...props}>{children}</DialogPrimitive.Root>
      )}
    </PresentationContext.Provider>
  )
}

export const ActionSheetTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Trigger>
>(function ActionSheetTrigger(props, ref) {
  const mode = useContext(PresentationContext)
  return mode === 'popover' ? (
    <PopoverPrimitive.Trigger ref={ref} {...props} />
  ) : (
    <DialogPrimitive.Trigger ref={ref} {...props} />
  )
})

export interface ActionSheetContentProps extends Omit<
  ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
  'title'
> {
  /** Short title above the actions. Without it a hidden "Actions" names the dialog. */
  title?: ReactNode
  /** One line explaining the choice, e.g. what will be deleted. */
  message?: ReactNode
  /**
   * Label of the separate cancel button (bottom sheet only; a popover dismisses by tapping out).
   * @default 'Cancel'
   */
  cancelLabel?: ReactNode
  /**
   * Accessible name when there is no visible title.
   * @default 'Actions'
   */
  label?: string
  /**
   * Popover presentation: which side of the trigger to open on.
   * @default 'bottom'
   */
  side?: 'top' | 'bottom' | 'left' | 'right'
  /**
   * Popover presentation: alignment against the trigger.
   * @default 'center'
   */
  align?: 'start' | 'center' | 'end'
  /**
   * Popover presentation: draw the tail pointing at the trigger.
   * @default true
   */
  arrow?: boolean
}

function Header({
  title,
  message,
  label,
  titleId,
  messageId,
  popover,
}: {
  title?: ReactNode
  message?: ReactNode
  label: string
  titleId: string
  messageId: string
  popover: boolean
}) {
  const TitleTag = popover ? 'h2' : DialogPrimitive.Title
  const MessageTag = popover ? 'p' : DialogPrimitive.Description
  const ids = (id: string) => (popover ? { id } : {})
  if (!title && !message) {
    return (
      <TitleTag className="lg-sr-only" {...ids(titleId)}>
        {label}
      </TitleTag>
    )
  }
  return (
    <div className="lg-actionsheet-header">
      {title ? (
        <TitleTag className="lg-actionsheet-title" {...ids(titleId)}>
          {title}
        </TitleTag>
      ) : (
        <TitleTag className="lg-sr-only" {...ids(titleId)}>
          {label}
        </TitleTag>
      )}
      {message ? (
        <MessageTag className="lg-actionsheet-message" {...ids(messageId)}>
          {message}
        </MessageTag>
      ) : null}
    </div>
  )
}

/**
 * A set of choices tied to an action: a glass group of actions with an optional title and
 * message. As a bottom sheet it has a separate Cancel below; as a popover (iPad) it is anchored
 * to the trigger with a tail.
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
      side = 'bottom',
      align = 'center',
      arrow = true,
      onPointerDownOutside,
      onInteractOutside,
      ...props
    },
    ref,
  ) {
    const mode = useContext(PresentationContext)
    const contentRef = useRef<HTMLDivElement>(null)
    const titleId = useId()
    const messageId = useId()
    const container = usePortalContainer()

    // A click on a toast over the sheet is not a click outside it.
    const outside = {
      onPointerDownOutside: (event: Parameters<NonNullable<typeof onPointerDownOutside>>[0]) => {
        onPointerDownOutside?.(event)
        ignoreToastTarget(event)
      },
      onInteractOutside: (event: Parameters<NonNullable<typeof onInteractOutside>>[0]) => {
        onInteractOutside?.(event)
        ignoreToastTarget(event)
      },
    }

    const focusSheet = (event: Event) => {
      onOpenAutoFocus?.(event)
      if (event.defaultPrevented) return
      // Focus the container, not its first action, so no choice looks pre-selected; Tab still
      // walks the actions and Escape cancels.
      event.preventDefault()
      contentRef.current?.focus()
    }

    if (mode === 'popover') {
      return (
        <PopoverPrimitive.Portal container={container}>
          <PopoverPrimitive.Content
            {...(props as ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>)}
            ref={mergeRefs(ref, contentRef)}
            side={side}
            align={align}
            sideOffset={arrow ? 15 : 10}
            collisionPadding={12}
            className={cx('lg-popover lg-actionsheet-popover', className)}
            data-arrow={arrow ? 'true' : undefined}
            aria-labelledby={titleId}
            aria-describedby={message ? messageId : undefined}
            onOpenAutoFocus={focusSheet}
            {...outside}
          >
            <PopoverPanel
              arrow={arrow}
              radius="card"
              material="thick"
              elevation="float"
              specular="edge"
              className="lg-actionsheet-group lg-actionsheet-popover-panel"
            >
              <Header
                title={title}
                message={message}
                label={label}
                titleId={titleId}
                messageId={messageId}
                popover
              />
              <div className="lg-actionsheet-actions">{children}</div>
            </PopoverPanel>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      )
    }

    return (
      <DialogPrimitive.Portal container={container}>
        <DialogPrimitive.Overlay className="lg-overlay lg-sheet-overlay lg-actionsheet-overlay" />
        <DialogPrimitive.Content
          ref={mergeRefs(ref, contentRef)}
          className={cx('lg-actionsheet', className)}
          onOpenAutoFocus={focusSheet}
          {...outside}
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
            <Header
              title={title}
              message={message}
              label={label}
              titleId={titleId}
              messageId={messageId}
              popover={false}
            />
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
  /**
   * `destructive` draws the action red, for deleting or discarding.
   * @default 'default'
   */
  tone?: 'default' | 'destructive'
  /** Leading glyph. */
  icon?: ReactNode
}

/** One choice. Choosing it closes the sheet after its onClick runs. */
export const ActionSheetAction = forwardRef<HTMLButtonElement, ActionSheetActionProps>(
  function ActionSheetAction({ className, tone = 'default', icon, children, ...props }, ref) {
    const mode = useContext(PresentationContext)
    const Close = mode === 'popover' ? PopoverPrimitive.Close : DialogPrimitive.Close
    return (
      <Close
        ref={ref}
        className={cx('lg-actionsheet-action', className)}
        data-tone={tone}
        {...props}
      >
        {icon ? (
          <span className="lg-actionsheet-icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        {children}
      </Close>
    )
  },
)
