import { forwardRef, type ButtonHTMLAttributes } from 'react'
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
  { className, variant, size, loading = false, disabled, children, type = 'button', ...props },
  ref,
) {
  const plain = variant === 'plain'
  const icon = size === 'icon' || size === 'icon-sm' || size === 'icon-lg'
  return (
    <GlassSurface
      as="button"
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      material={variant === 'prominent' || variant === 'destructive' ? 'clear' : 'regular'}
      radius="pill"
      elevation={plain ? 'none' : 'raised'}
      refraction={!plain}
      specular={variant === 'prominent' || variant === 'destructive' ? 'edge' : 'pointer'}
      interactive
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading ? <Spinner /> : null}
      {icon && loading ? null : children}
    </GlassSurface>
  )
})

export { buttonVariants }
