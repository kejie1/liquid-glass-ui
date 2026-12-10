import { forwardRef, type HTMLAttributes } from 'react'
import { type VariantProps } from 'class-variance-authority'
import { badgeVariants } from './variants'
import { cn } from '../../lib/cn'
import { GlassSurface } from '../GlassSurface'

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

export { badgeVariants } from './variants'
