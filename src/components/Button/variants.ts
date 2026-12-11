import { cva } from 'class-variance-authority'

export const buttonVariants = cva('lg-button', {
  variants: {
    /** 样式：`glass` 折射玻璃（默认）、`prominent` 主题色实心、`tinted` 淡色底、`plain` 纯文字、`destructive` 危险操作。 */
    variant: {
      glass: 'lg-button-glass',
      prominent: 'lg-button-prominent',
      tinted: 'lg-button-tinted',
      plain: 'lg-button-plain',
      destructive: 'lg-button-destructive',
    },
    /** 尺寸：`mini`、`sm`、`md`（默认）、`lg`、`xl`；`icon`、`icon-sm`、`icon-lg` 是正方形图标按钮，需要 `aria-label`。 */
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
