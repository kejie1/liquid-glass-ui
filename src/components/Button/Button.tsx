import {
  forwardRef,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
} from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/cn'
import { GlassSurface } from '../GlassSurface'

const buttonVariants = cva('lg-button', {
  variants: {
    variant: {
      glass: 'lg-button-glass',
      prominent: 'lg-button-prominent',
      tinted: 'lg-button-tinted',
      plain: 'lg-button-plain',
      destructive: 'lg-button-destructive',
    },
    size: {
      mini: 'lg-button-mini',
      sm: 'lg-button-sm',
      md: 'lg-button-md',
      lg: 'lg-button-lg',
      xl: 'lg-button-xl',
      icon: 'lg-button-icon',
      'icon-sm': 'lg-button-icon-sm',
      'icon-lg': 'lg-button-icon-lg',
    },
  },
  defaultVariants: {
    variant: 'glass',
    size: 'md',
  },
})

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  loading?: boolean
}

function Spinner() {
  return <span className="lg-spinner" aria-hidden="true" />
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant,
    size,
    loading = false,
    disabled,
    children,
    type = 'button',
    onClick,
    onKeyDown,
    ...props
  },
  ref,
) {
  const inactive = Boolean(disabled || loading)
  const solid = variant === 'prominent' || variant === 'destructive'
  const icon = size === 'icon' || size === 'icon-sm' || size === 'icon-lg'
  const content = (
    <>
      {loading ? <Spinner /> : null}
      {icon && loading ? null : children}
    </>
  )

  if (solid || variant === 'plain') {
    return (
      <button
        ref={ref}
        type={type}
        disabled={inactive}
        aria-busy={loading || undefined}
        className={cn(buttonVariants({ variant, size }), className)}
        onClick={onClick}
        onKeyDown={onKeyDown}
        {...props}
      >
        {content}
      </button>
    )
  }

  return (
    <GlassSurface
      ref={ref as unknown as Ref<HTMLElement>}
      role="button"
      type="button"
      disabled={inactive}
      tabIndex={inactive ? -1 : 0}
      aria-busy={loading || undefined}
      radius={icon ? 'circle' : 'pill'}
      material="regular"
      elevation="raised"
      interactive
      className={cn(buttonVariants({ variant, size }), className)}
      onClick={(event: MouseEvent<HTMLElement>) => {
        if (inactive) return
        onClick?.(event as unknown as MouseEvent<HTMLButtonElement>)
      }}
      onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
        onKeyDown?.(event as unknown as KeyboardEvent<HTMLButtonElement>)
        if (inactive) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          event.currentTarget.click()
        }
      }}
      {...props}
    >
      {content}
    </GlassSurface>
  )
})

export { buttonVariants }
