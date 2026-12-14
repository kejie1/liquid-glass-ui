import { cva } from 'class-variance-authority'

export const buttonVariants = cva('lg-button', {
  variants: {
    /**
     * Style: `glass`, refracting glass (the default); `prominent`, solid accent; `tinted`, a pale
     * accent fill; `plain`, text only; `destructive`, for a dangerous action.
     */
    variant: {
      glass: 'lg-button-glass',
      prominent: 'lg-button-prominent',
      tinted: 'lg-button-tinted',
      plain: 'lg-button-plain',
      destructive: 'lg-button-destructive',
    },
    /**
     * Size: `mini`, `sm`, `md` (the default), `lg` or `xl`; `icon`, `icon-sm` and `icon-lg` are
     * square icon buttons and need an `aria-label`.
     */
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
