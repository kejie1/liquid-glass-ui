'use client'
import {
  forwardRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from 'react'
import { cx } from '../../lib/cx'
import { useFieldControlProps } from '../../lib/field'
import { useAutoRepeat } from '../../lib/use-auto-repeat'
import { clampNumber, stepNumber } from '../../lib/number'
import { useControllableState } from '../../lib/use-controllable'
import { GlassSurface } from '../GlassSurface'
import { MinusGlyph, PlusGlyph } from '../Stepper/Stepper'

export interface NumberFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step' | 'size'
> {
  /** 受控的数值，`null` 表示空。 */
  value?: number | null
  /**
   * 非受控时的初始值。
   * @default null
   */
  defaultValue?: number | null
  /**
   * 最小值。
   * @default Number.NEGATIVE_INFINITY
   */
  min?: number
  /**
   * 最大值。
   * @default Number.POSITIVE_INFINITY
   */
  max?: number
  /** 步长，默认 1。键盘上下键和加减按钮都按它增减。 */
  step?: number
  /**
   * 标记为无效：设置 `aria-invalid` 并显示红色描边。
   * @default false
   */
  invalid?: boolean
  /** 数值变化时调用；输入为空时是 `null`。 */
  onValueChange?: (value: number | null) => void
  /**
   * 减号按钮的无障碍名称。
   * @default 'Decrease'
   */
  decrementLabel?: string
  /**
   * 加号按钮的无障碍名称。
   * @default 'Increase'
   */
  incrementLabel?: string
}

function parse(text: string) {
  const cleaned = text.replace(/[\s,，_]/g, '').replace(/[．。]/g, '.')
  if (cleaned === '' || cleaned === '-') return null
  const number = Number(cleaned)
  return Number.isFinite(number) ? number : undefined
}

/**
 * One glass capsule holding a numeric input and two flat steppers. The steppers are 32px
 * circles inset 6px from a 44px capsule, so their radius (16) is the capsule's (22) minus
 * the inset.
 */
export const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(function NumberField(
  {
    className,
    value,
    defaultValue = null,
    min = Number.NEGATIVE_INFINITY,
    max = Number.POSITIVE_INFINITY,
    step = 1,
    invalid: invalidProp = false,
    disabled: disabledProp,
    onValueChange,
    onBlur,
    onKeyDown,
    decrementLabel = 'Decrease',
    incrementLabel = 'Increase',
    ...rest
  },
  ref,
) {
  const { props, invalid } = useFieldControlProps({ ...rest, disabled: disabledProp }, invalidProp)
  const disabled = props.disabled
  const [current, setCurrent] = useControllableState<number | null>(
    value,
    defaultValue,
    onValueChange,
  )
  const [draft, setDraft] = useState<string | null>(null)

  const commit = (next: number | null) => {
    setDraft(null)
    const snapped = next === null ? null : clampNumber(next, min, max)
    if (snapped !== current) setCurrent(snapped)
  }
  const move = (direction: number) => {
    const base = parse(draft ?? '') ?? current ?? (Number.isFinite(min) ? min : 0)
    commit(stepNumber(base, direction, step, min, max))
  }
  const decrement = useAutoRepeat(() => move(-1))
  const increment = useAutoRepeat(() => move(1))

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    const actions: Record<string, () => void> = {
      ArrowUp: () => move(1),
      ArrowDown: () => move(-1),
      PageUp: () => move(10),
      PageDown: () => move(-10),
      Home: () => Number.isFinite(min) && commit(min),
      End: () => Number.isFinite(max) && commit(max),
      Enter: () => {
        const parsed = parse(draft ?? '')
        if (draft !== null) commit(parsed === undefined ? current : parsed)
      },
    }
    const action = actions[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  return (
    <GlassSurface
      className={cx('lg-field lg-number-field', className)}
      radius="pill"
      material="regular"
      elevation="raised"
      specular="edge"
      data-invalid={invalid ? 'true' : undefined}
      data-disabled={disabled ? '' : undefined}
    >
      <input
        ref={ref}
        type="text"
        inputMode="decimal"
        role="spinbutton"
        autoComplete="off"
        className="lg-field-control lg-number-input"
        aria-valuenow={current ?? undefined}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-invalid={invalid || undefined}
        value={draft ?? (current === null ? '' : String(current))}
        onChange={(event: ChangeEvent<HTMLInputElement>) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={(event) => {
          onBlur?.(event)
          if (draft === null) return
          const parsed = parse(draft)
          commit(parsed === undefined ? current : parsed)
        }}
        {...props}
      />
      <span className="lg-number-steppers">
        <button
          type="button"
          tabIndex={-1}
          className="lg-number-btn"
          aria-label={decrementLabel}
          disabled={disabled || (current !== null && current <= min)}
          {...decrement}
        >
          <MinusGlyph />
        </button>
        <button
          type="button"
          tabIndex={-1}
          className="lg-number-btn"
          aria-label={incrementLabel}
          disabled={disabled || (current !== null && current >= max)}
          {...increment}
        >
          <PlusGlyph />
        </button>
      </span>
    </GlassSurface>
  )
})
