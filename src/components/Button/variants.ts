import { cva } from 'class-variance-authority'

export const buttonVariants = cva('lg-button', {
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
