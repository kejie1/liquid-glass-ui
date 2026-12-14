'use client'
import { forwardRef, useRef, type InputHTMLAttributes, type KeyboardEvent } from 'react'
import { cx } from '../../lib/cx'
import { useFieldControlProps } from '../../lib/field'
import { mergeRefs } from '../../lib/merge-refs'
import { useControllableState } from '../../lib/use-controllable'
import { GlassSurface } from '../GlassSurface'

export interface SearchFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'size'
> {
  /** The text (controlled). */
  value?: string
  /**
   * The initial text (uncontrolled).
   * @default ''
   */
  defaultValue?: string
  /** Called with the new text (the clear button calls it with an empty string). */
  onValueChange?: (value: string) => void
  /** Called after the clear button or Escape empties the field. */
  onClear?: () => void
  /**
   * Accessible name of the clear button.
   * @default 'Clear'
   */
  clearLabel?: string
}

/** iOS 26 search field: a glass capsule with a magnifier and a clear button once it has text. */
export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  {
    className,
    style,
    value,
    defaultValue = '',
    onValueChange,
    onClear,
    clearLabel = 'Clear',
    placeholder = 'Search',
    disabled: disabledProp,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const { props } = useFieldControlProps({ ...rest, disabled: disabledProp })
  const disabled = props.disabled
  const inputRef = useRef<HTMLInputElement>(null)
  const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange)
  const clear = () => {
    setCurrent('')
    onClear?.()
    inputRef.current?.focus()
  }
  return (
    <GlassSurface
      className={cx('lg-field lg-search', className)}
      style={style}
      radius="pill"
      material="regular"
      elevation="raised"
      specular="edge"
      data-disabled={disabled ? '' : undefined}
    >
      <svg viewBox="0 0 20 20" className="lg-search-icon" aria-hidden="true">
        <circle cx="8.6" cy="8.6" r="5.6" fill="none" stroke="currentColor" strokeWidth="1.9" />
        <path d="m12.8 12.8 4 4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
      <input
        ref={mergeRefs(ref, inputRef)}
        type="search"
        enterKeyHint="search"
        className="lg-field-control lg-search-input"
        placeholder={placeholder}
        value={current}
        onChange={(event) => setCurrent(event.target.value)}
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          onKeyDown?.(event)
          if (event.key === 'Escape' && current && !event.defaultPrevented) {
            event.preventDefault()
            clear()
          }
        }}
        {...props}
      />
      {current && !disabled ? (
        <button type="button" className="lg-search-clear" aria-label={clearLabel} onClick={clear}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="8" fill="currentColor" />
            <path
              d="m7.2 7.2 5.6 5.6m0-5.6-5.6 5.6"
              stroke="var(--lg-search-clear-x, #fff)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      ) : null}
    </GlassSurface>
  )
})
