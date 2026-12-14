'use client'
import { forwardRef, useRef, useState, type InputHTMLAttributes } from 'react'
import { cx } from '../../lib/cx'
import { useFieldControlProps } from '../../lib/field'
import { mergeRefs } from '../../lib/merge-refs'
import { useControllableState } from '../../lib/use-controllable'
import { GlassSurface } from '../GlassSurface'

export interface OTPFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'maxLength' | 'size'
> {
  /** Number of digits. Defaults to 6. */
  length?: number
  /** The code (controlled). */
  value?: string
  /**
   * The initial code (uncontrolled).
   * @default ''
   */
  defaultValue?: string
  /** Called on each change; once every digit is filled `onComplete` fires too. */
  onValueChange?: (value: string) => void
  /** Called once every cell is filled. */
  onComplete?: (value: string) => void
  /**
   * `numeric` keeps digits only; `alphanumeric` keeps letters and digits, upper-cased.
   * @default 'numeric'
   */
  mode?: 'numeric' | 'alphanumeric'
  /**
   * Put a small gap after every N cells, e.g. 3 for "123 456". 0 for none.
   * @default length === 6 ? 3 : 0
   */
  groupSize?: number
  /** Marks the field invalid: sets `aria-invalid` and draws the red outline. */
  invalid?: boolean
}

/**
 * One-time-code entry: identical glass cells over a single real input, so paste, autofill
 * ("one-time-code"), Backspace and screen readers all work as for one text field.
 */
export const OTPField = forwardRef<HTMLInputElement, OTPFieldProps>(function OTPField(
  {
    length = 6,
    value,
    defaultValue = '',
    onValueChange,
    onComplete,
    mode = 'numeric',
    groupSize = length === 6 ? 3 : 0,
    invalid: invalidProp,
    className,
    style,
    onFocus,
    onBlur,
    ...rest
  },
  ref,
) {
  const { props, invalid } = useFieldControlProps(rest, invalidProp)
  const inputRef = useRef<HTMLInputElement>(null)
  const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange)
  const [focused, setFocused] = useState(false)
  const clean = (text: string) =>
    (mode === 'numeric'
      ? text.replace(/\D/g, '')
      : text.replace(/[^a-z0-9]/gi, '').toUpperCase()
    ).slice(0, length)
  const activeIndex = Math.min(current.length, length - 1)

  return (
    <div
      className={cx('lg-otp', className)}
      style={style}
      data-invalid={invalid ? 'true' : undefined}
      data-disabled={props.disabled ? '' : undefined}
    >
      <input
        ref={mergeRefs(ref, inputRef)}
        type="text"
        inputMode={mode === 'numeric' ? 'numeric' : 'text'}
        autoComplete="one-time-code"
        pattern={mode === 'numeric' ? `\\d{${length}}` : undefined}
        spellCheck={false}
        className="lg-otp-input"
        aria-invalid={invalid || undefined}
        value={current}
        onChange={(event) => {
          const next = clean(event.target.value)
          setCurrent(next)
          if (next.length === length && next !== current) onComplete?.(next)
        }}
        onFocus={(event) => {
          onFocus?.(event)
          setFocused(true)
          const end = event.currentTarget.value.length
          event.currentTarget.setSelectionRange(end, end)
        }}
        onBlur={(event) => {
          onBlur?.(event)
          setFocused(false)
        }}
        {...props}
      />
      {Array.from({ length }, (_, index) => {
        const char = current[index] ?? ''
        const active = focused && index === activeIndex
        return (
          <span
            key={index}
            className="lg-otp-slot"
            data-gap={groupSize > 0 && index > 0 && index % groupSize === 0 ? '' : undefined}
            aria-hidden="true"
          >
            <GlassSurface
              radius="field"
              material="regular"
              elevation="raised"
              specular="edge"
              className="lg-otp-cell"
              data-active={active ? '' : undefined}
              data-filled={char ? '' : undefined}
            >
              {char}
              {active && !char ? <span className="lg-otp-caret" /> : null}
            </GlassSurface>
          </span>
        )
      })}
    </div>
  )
})
