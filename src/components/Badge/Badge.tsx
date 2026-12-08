import { forwardRef, type HTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/cn'
import { GlassSurface } from '../GlassSurface'

const badgeVariants = cva('lg-badge', {
  variants: {
    variant: {
      neutral: 'lg-badge-neutral',
      accent: 'lg-badge-accent',
      success: 'lg-badge-success',
      warning: 'lg-badge-warning',
      danger: 'lg-badge-danger',
    },
  },
  defaultVariants: { variant: 'neutral' },
})

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { className, variant, ...props },
  ref,
) {
  return (
    <GlassSurface
      as="span"
      ref={ref}
      radius="pill"
      material="regular"
      elevation="none"
      specular="edge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
})

export { badgeVariants }
