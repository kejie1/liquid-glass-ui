import { cva } from 'class-variance-authority'

export const badgeVariants = cva('lg-badge', {
  variants: {
    /** Semantic colour: `neutral` (the default), `accent`, `success`, `warning` or `danger`. */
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
