'use client'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useCallback,
  useId,
  useState,
  type ComponentPropsWithoutRef,
  type HTMLAttributes,
} from 'react'
import { cx } from '../../lib/cx'
import { PopoverPanel } from './PopoverPanel'
import { usePortalContainer } from '../../theme'

export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger
export const PopoverAnchor = PopoverPrimitive.Anchor
export const PopoverClose = PopoverPrimitive.Close

/** Lets a PopoverTitle name the dialog it is in (`aria-labelledby`), and tells it one exists. */
const TitleContext = createContext<{ id: string; register: (on: boolean) => void } | null>(null)

export interface PopoverContentProps extends ComponentPropsWithoutRef<
  typeof PopoverPrimitive.Content
> {
  /** Draw the tail that points at the trigger. On by default, as on iOS. */
  arrow?: boolean
}

/**
 * A floating glass panel anchored to its trigger, with a frosted tail pointing at it. It grows
 * out of the trigger's side.
 */
export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(
  function PopoverContent(
    {
      className,
      children,
      arrow = true,
      sideOffset = arrow ? 15 : 10,
      collisionPadding = 12,
      arrowPadding = 30,
      onOpenAutoFocus,
      ...props
    },
    ref,
  ) {
    const titleId = useId()
    const [hasTitle, setHasTitle] = useState(false)
    // Without a title or an aria-label, a popover is named after the control that opened it
    // (the usual pattern for a dialog that explains its trigger).
    const [triggerId, setTriggerId] = useState<string>()
    const setRef = useCallback(
      (el: HTMLDivElement | null) => {
        if (el?.id) {
          const trigger = el.ownerDocument.querySelector<HTMLElement>(
            `[aria-controls="${CSS.escape(el.id)}"]`,
          )
          if (trigger) {
            trigger.id ||= `${el.id}-trigger`
            setTriggerId(trigger.id)
          }
        }
        if (typeof ref === 'function') ref(el)
        else if (ref) ref.current = el
      },
      [ref],
    )
    return (
      <PopoverPrimitive.Portal container={usePortalContainer()}>
        <PopoverPrimitive.Content
          ref={setRef}
          sideOffset={sideOffset}
          collisionPadding={collisionPadding}
          arrowPadding={arrowPadding}
          className={cx('lg-popover', className)}
          data-arrow={arrow ? 'true' : undefined}
          aria-labelledby={
            props['aria-label']
              ? undefined
              : (props['aria-labelledby'] ?? (hasTitle ? titleId : triggerId))
          }
          // Focus the panel rather than its first control, so opening with a pointer does not
          // paint a focus halo on, say, a slider thumb. Keyboard users Tab in from there.
          onOpenAutoFocus={(event) => {
            onOpenAutoFocus?.(event)
            if (event.defaultPrevented) return
            event.preventDefault()
            ;(event.currentTarget as HTMLElement | null)?.focus()
          }}
          {...props}
        >
          <PopoverPanel
            arrow={arrow}
            radius="card"
            elevation="float"
            material="thick"
            specular="edge"
            className="lg-popover-panel"
          >
            <TitleContext.Provider value={{ id: titleId, register: setHasTitle }}>
              {children}
            </TitleContext.Provider>
          </PopoverPanel>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    )
  },
)

export const PopoverTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  function PopoverTitle({ className, id, ...props }, ref) {
    const title = useContext(TitleContext)
    const register = title?.register
    useEffect(() => {
      register?.(true)
      return () => register?.(false)
    }, [register])
    return (
      <h3 ref={ref} id={id ?? title?.id} className={cx('lg-popover-title', className)} {...props} />
    )
  },
)

export const PopoverDescription = forwardRef<
  HTMLParagraphElement,
  HTMLAttributes<HTMLParagraphElement>
>(function PopoverDescription({ className, ...props }, ref) {
  return <p ref={ref} className={cx('lg-popover-description', className)} {...props} />
})
