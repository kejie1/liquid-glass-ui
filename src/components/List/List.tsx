import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react'
import { cx } from '../../lib/cx'

/** A stack of inset-grouped sections, as in Settings. */
export const List = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function List(
  { className, ...props },
  ref,
) {
  return <div ref={ref} className={cx('lg-list', className)} {...props} />
})

export interface ListSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Small caption above the group. */
  header?: ReactNode
  /** Explanatory text under the group. */
  footer?: ReactNode
}

/** One rounded group of rows on the frosted content material, with optional header and footer. */
export const ListSection = forwardRef<HTMLElement, ListSectionProps>(function ListSection(
  { className, header, footer, children, ...props },
  ref,
) {
  return (
    <section ref={ref} className={cx('lg-list-section', className)} {...props}>
      {header ? <h3 className="lg-list-header">{header}</h3> : null}
      <div role="list" className="lg-standard lg-list-group">
        {children}
      </div>
      {footer ? <p className="lg-list-footer">{footer}</p> : null}
    </section>
  )
})

type Accessory = 'chevron' | 'check' | 'none' | ReactNode

interface ListItemBase {
  /** Leading glyph, drawn white on a rounded coloured square. */
  icon?: ReactNode
  /** Square colour, e.g. var(--lg-blue) or '#ff9500'. */
  iconColor?: string
  /** Line under the title. */
  subtitle?: ReactNode
  /** Trailing secondary value, e.g. the current setting. */
  detail?: ReactNode
  /**
   * `chevron` for navigation, `check` for the chosen option, or a control such as a Switch.
   * @default 'none'
   */
  accessory?: Accessory
  /** Tone of the row: `default`, `destructive` (red) or `accent`. */
  tone?: 'default' | 'destructive' | 'accent'
  /**
   * Disabled: dimmed and not clickable.
   * @default false
   */
  disabled?: boolean
}

type AsButton = ListItemBase &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'disabled'> & {
    /** Not a link. Give `onClick` to render it as a button. */
    href?: undefined
  }
type AsLink = ListItemBase &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
    /** 链接地址；传入后渲染成 `<a>`。 */
    href: string
  }

export type ListItemProps = AsButton | AsLink

function Chevron() {
  return (
    <svg viewBox="0 0 16 16" className="lg-list-chevron" aria-hidden="true">
      <path
        d="m6 3.5 4.5 4.5L6 12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="lg-list-check" aria-hidden="true">
      <path
        d="M3.5 8.2 6.4 11l6.1-6.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * A 44pt+ row. With `onClick` it is a button and with `href` a link, highlighting on press;
 * otherwise it is static and can hold its own control in `accessory`.
 */
export const ListItem = forwardRef<HTMLElement, ListItemProps>(function ListItem(props, ref) {
  const {
    className,
    icon,
    iconColor,
    subtitle,
    detail,
    accessory = 'none',
    tone = 'default',
    disabled = false,
    children,
    style,
    ...rest
  } = props
  const interactive =
    'href' in props ? props.href !== undefined : 'onClick' in props && props.onClick !== undefined
  const trailing =
    accessory === 'chevron' ? (
      <Chevron />
    ) : accessory === 'check' ? (
      <Check />
    ) : accessory === 'none' ? null : (
      accessory
    )
  const body = (
    <>
      {icon ? (
        <span
          className="lg-list-icon"
          style={
            iconColor
              ? ({ '--lg-list-icon-bg': iconColor, '--lg-list-icon-fg': '#fff' } as CSSProperties)
              : undefined
          }
          aria-hidden="true"
        >
          {icon}
        </span>
      ) : null}
      <span className="lg-list-text">
        <span className="lg-list-title">{children}</span>
        {subtitle ? <span className="lg-list-subtitle">{subtitle}</span> : null}
      </span>
      {detail ? <span className="lg-list-detail">{detail}</span> : null}
      {trailing ? <span className="lg-list-accessory">{trailing}</span> : null}
    </>
  )
  const shared = {
    className: 'lg-list-row',
    'data-tone': tone,
    'data-interactive': interactive ? '' : undefined,
    'data-disabled': disabled ? '' : undefined,
  }
  let row: ReactNode
  if ('href' in props && props.href !== undefined) {
    const { href, ...anchor } = rest as AnchorHTMLAttributes<HTMLAnchorElement>
    row = (
      <a
        ref={ref as Ref<HTMLAnchorElement>}
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        {...shared}
        {...anchor}
      >
        {body}
      </a>
    )
  } else if (interactive) {
    const button = rest as ButtonHTMLAttributes<HTMLButtonElement>
    row = (
      <button
        ref={ref as Ref<HTMLButtonElement>}
        type="button"
        disabled={disabled}
        {...shared}
        {...button}
      >
        {body}
      </button>
    )
  } else {
    row = (
      <div
        ref={ref as Ref<HTMLDivElement>}
        {...shared}
        {...(rest as HTMLAttributes<HTMLDivElement>)}
      >
        {body}
      </div>
    )
  }
  return (
    <div
      role="listitem"
      className={cx('lg-list-item', className)}
      data-inset={icon ? 'icon' : 'text'}
      style={style}
    >
      {row}
    </div>
  )
})
