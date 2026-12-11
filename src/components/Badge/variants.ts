import { cva } from 'class-variance-authority'

export const badgeVariants = cva('lg-badge', {
  variants: {
    /** 语义色：`neutral`（默认）、`accent`、`success`、`warning`、`danger`。 */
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
