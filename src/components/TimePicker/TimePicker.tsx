'use client'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import { forwardRef, useId, useMemo, type KeyboardEvent, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { useField, useFieldControlProps } from '../../lib/field'
import { useControllableState } from '../../lib/use-controllable'
import { GlassSurface } from '../GlassSurface'
import { PopoverContent } from '../Popover'
import { dayPeriods, timeLabels, type TimeLabels } from './labels'
import { formatTime, hourCycleFor, parseTime, snapMinutes, toISOTime, type TimeOfDay } from './time'
import { Wheel } from './Wheel'

export interface TimeWheelsProps {
  /** The time shown, `{ hours, minutes }` (24-hour); `null` shows `placeholderTime`. */
  value: TimeOfDay | null
  /**
   * Called with the new `{ hours, minutes }` when a wheel turns; minutes are a multiple of
   * `minuteStep`.
   */
  onValueChange: (value: TimeOfDay) => void
  /** Drawn while there is no value; the first turn of a wheel starts from it. Default 09:00. */
  placeholderTime?: TimeOfDay
  /**
   * BCP 47 locale for the AM/PM names, the column order and the built-in labels.
   * @default 'en-US'
   */
  locale?: string
  /** 12 (with AM/PM) or 24. Defaults to the locale's. */
  hourCycle?: 12 | 24
  /** Minutes between choices, e.g. 5 or 15. Default 1. */
  minuteStep?: number
  /**
   * Rows each wheel shows: 5 like iOS, 3 where space is short.
   * @default 5
   */
  rows?: 3 | 5
  /** Replaces some of the columns' accessible names. Defaults to English, or Chinese for `zh`. */
  labels?: Partial<TimeLabels>
  /** Disables every wheel. */
  disabled?: boolean
  /** Extra classes for the wheels' container. */
  className?: string
}

const NINE: TimeOfDay = { hours: 9, minutes: 0 }
const pad = (n: number) => String(n).padStart(2, '0')

/**
 * The iOS time wheels: hours, minutes and, on a 12-hour clock, AM/PM. Each column is a spin
 * button for the keyboard and assistive technology.
 */
export function TimeWheels({
  value,
  onValueChange,
  placeholderTime = NINE,
  locale = 'en-US',
  hourCycle,
  minuteStep = 1,
  rows = 5,
  labels: labelsProp,
  disabled,
  className,
}: TimeWheelsProps) {
  const labels = { ...timeLabels(locale), ...labelsProp }
  const cycle = hourCycle ?? hourCycleFor(locale)
  const step = Math.max(1, Math.min(30, Math.round(minuteStep)))
  const shown = value ?? placeholderTime
  const minutes = snapMinutes(shown.minutes, step)
  const pm = shown.hours >= 12
  const [am, pmName] = useMemo(() => dayPeriods(locale), [locale])

  const hourOptions = useMemo(
    () =>
      cycle === 12
        ? Array.from({ length: 12 }, (_, i) => ({
            value: i === 0 ? 12 : i,
            label: String(i === 0 ? 12 : i),
          }))
        : Array.from({ length: 24 }, (_, i) => ({ value: i, label: pad(i) })),
    [cycle],
  )
  const minuteOptions = useMemo(
    () =>
      Array.from({ length: Math.ceil(60 / step) }, (_, i) => ({
        value: i * step,
        label: pad(i * step),
      })),
    [step],
  )
  const periodOptions = useMemo(
    () => [
      { value: 'am', label: am },
      { value: 'pm', label: pmName },
    ],
    [am, pmName],
  )

  const set = (next: Partial<TimeOfDay>) => onValueChange({ hours: shown.hours, minutes, ...next })
  const hourValue = cycle === 12 ? shown.hours % 12 || 12 : shown.hours
  const fromDial = (h: number, isPm = pm) => (cycle === 12 ? (h % 12) + (isPm ? 12 : 0) : h)
  // zh-CN and ja put 上午/下午 before the hour.
  const periodFirst = /^(zh|ja|ko)\b/i.test(locale)

  const period = cycle === 12 && (
    <Wheel
      key="period"
      options={periodOptions}
      value={pm ? 'pm' : 'am'}
      onValueChange={(p) => set({ hours: fromDial(hourValue, p === 'pm') })}
      aria-label={labels.period}
      rows={rows}
      disabled={disabled}
      className="lg-wheel-period"
    />
  )
  return (
    <div
      className={cx('lg-time-wheels', className)}
      data-rows={rows}
      data-placeholder={value ? undefined : ''}
    >
      {periodFirst && period}
      <Wheel
        options={hourOptions}
        value={hourValue}
        onValueChange={(h) => set({ hours: fromDial(h) })}
        aria-label={labels.hour}
        rows={rows}
        disabled={disabled}
      />
      <span className="lg-time-colon" aria-hidden="true">
        :
      </span>
      <Wheel
        options={minuteOptions}
        value={minutes}
        onValueChange={(m) => set({ minutes: m })}
        aria-label={labels.minute}
        rows={rows}
        disabled={disabled}
      />
      {!periodFirst && period}
    </div>
  )
}

export interface TimePickerProps {
  /**
   * `field`: a glass pill like Select. `compact`: the iOS compact time button. `inline`: the
   * wheels themselves, without a popover.
   * @default 'field'
   */
  variant?: 'field' | 'compact' | 'inline'
  /**
   * The chosen time (controlled; `null` for none): `HH:mm` (24-hour), e.g. `"09:41"`, like
   * `<input type="time">`. A plain wall-clock string with no date or zone, so it is safe to pass
   * from the server and the same in every time zone (no DST rules apply).
   */
  value?: string | null
  /**
   * The initially chosen time (uncontrolled), `HH:mm`.
   * @default null
   */
  defaultValue?: string | null
  /**
   * Called with the new `HH:mm` (24-hour, whatever `hourCycle` shows) each time a wheel turns;
   * minutes are a multiple of `minuteStep`.
   */
  onValueChange?: (value: string | null) => void
  /**
   * BCP 47 locale for the trigger text, the 12/24-hour default, the AM/PM names and the
   * built-in labels (a `zh` locale gets Chinese ones), e.g. `"zh-CN"`.
   * @default 'en-US'
   */
  locale?: string
  /** 12 (AM/PM) or 24-hour wheels and trigger text. Defaults to the locale's. */
  hourCycle?: 12 | 24
  /**
   * Minutes between choices on the wheel, e.g. 5 or 15 (1–30). A value off the step shows on
   * the step below it.
   * @default 1
   */
  minuteStep?: number
  /** Where the wheels start while nothing is chosen (`HH:mm`). Default `"09:00"`. */
  placeholderTime?: string
  /** Shown on the trigger when nothing is chosen. Defaults to "Select time" / "选择时间". */
  placeholder?: ReactNode
  /**
   * Replaces some of the built-in labels (hour, minute, AM/PM, the popover's name, the
   * placeholder). Defaults to English, or Chinese for a `zh` locale.
   */
  labels?: Partial<TimeLabels>
  /** Whether the popover is open (controlled). Pair with `onOpenChange`. Not used `inline`. */
  open?: boolean
  /**
   * Whether the popover starts open (uncontrolled).
   * @default false
   */
  defaultOpen?: boolean
  /** Called with the new open state when the popover opens or closes. */
  onOpenChange?: (open: boolean) => void
  /**
   * Form field name: submits `HH:mm` through a hidden input (empty when nothing is chosen).
   * Inside a `Field`, the field's `name` is used when this is unset.
   */
  name?: string
  /** Id of the trigger. Inside a `Field`, defaults to the field's id (wired to its label). */
  id?: string
  /** Disables the trigger (and the wheels). Inside a `Field`, also inherited from it. */
  disabled?: boolean
  /** Marks the field as required (`aria-required`). Inside a `Field`, also inherited from it. */
  required?: boolean
  /** Shows the invalid state and sets `aria-invalid`. Inside a `Field`, also inherited from it. */
  invalid?: boolean
  /** Accessible name when there is no surrounding Field label. */
  'aria-label'?: string
  /** Extra classes for the trigger (or the inline wheels). */
  className?: string
  /**
   * Side of the trigger the popover opens on (it flips when there is no room).
   * @default 'bottom'
   */
  side?: 'top' | 'bottom' | 'left' | 'right'
  /**
   * Alignment of the popover against the trigger.
   * @default 'start'
   */
  align?: 'start' | 'center' | 'end'
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 16 16" className="lg-datepicker-icon" aria-hidden="true">
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 4.75V8l2.25 1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * A time of day, iOS style: a field (or the compact grey button) that opens the time wheels in
 * a glass popover, or the wheels inline. 24- or 12-hour by locale (`hourCycle` overrides),
 * minutes in steps of `minuteStep`. The value is an `HH:mm` string. Works inside <Field>.
 */
export const TimePicker = forwardRef<HTMLButtonElement, TimePickerProps>(function TimePicker(
  {
    variant = 'field',
    value: valueProp,
    defaultValue = null,
    onValueChange,
    locale = 'en-US',
    hourCycle,
    minuteStep = 1,
    placeholderTime,
    placeholder,
    labels: labelsProp,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    name: nameProp,
    id: idProp,
    disabled: disabledProp,
    required: requiredProp,
    invalid: invalidProp,
    'aria-label': ariaLabel,
    className,
    side = 'bottom',
    align = 'start',
  },
  ref,
) {
  const labels = { ...timeLabels(locale), ...labelsProp }
  const field = useField()
  const { props: control, invalid } = useFieldControlProps(
    {
      id: idProp,
      name: nameProp,
      required: requiredProp,
      disabled: disabledProp,
      'aria-describedby': undefined as string | undefined,
    },
    invalidProp,
  )
  const valueId = useId()
  const [value, setValue] = useControllableState<string | null>(
    valueProp,
    defaultValue,
    onValueChange,
  )
  const [open, setOpen] = useControllableState<boolean>(openProp, defaultOpen, onOpenChange)
  const time = parseTime(value)
  const start = parseTime(placeholderTime) ?? NINE
  const text = time ? formatTime(time, locale, hourCycle) : null
  const fallback = placeholder ?? labels.placeholder
  const onWheels = (t: TimeOfDay) => setValue(toISOTime(t))
  const hidden = control.name ? (
    <input type="hidden" name={control.name} value={time ? toISOTime(time) : ''} />
  ) : null
  const wheels = (
    <TimeWheels
      value={time}
      onValueChange={onWheels}
      placeholderTime={start}
      locale={locale}
      hourCycle={hourCycle}
      minuteStep={minuteStep}
      labels={labelsProp}
      disabled={Boolean(control.disabled)}
    />
  )
  if (variant === 'inline') {
    return (
      <div
        className={cx('lg-timepicker-inline', className)}
        role="group"
        id={control.id}
        aria-label={ariaLabel ?? (field ? undefined : labels.chooseTime)}
        aria-labelledby={field && !ariaLabel ? field.labelId : undefined}
        aria-describedby={control['aria-describedby']}
      >
        {wheels}
        {hidden}
      </div>
    )
  }
  const labelledBy = field && !ariaLabel ? `${field.labelId} ${valueId}` : undefined
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild disabled={Boolean(control.disabled)}>
        {variant === 'compact' ? (
          <button
            ref={ref}
            type="button"
            id={control.id}
            className={cx('lg-datepicker-compact', className)}
            data-open={open ? '' : undefined}
            data-placeholder={time ? undefined : ''}
            aria-label={ariaLabel ? `${ariaLabel}, ${text ?? fallback}` : undefined}
            aria-labelledby={labelledBy}
            aria-describedby={control['aria-describedby']}
            aria-invalid={invalid || undefined}
            disabled={control.disabled}
          >
            <span id={valueId}>{text ?? fallback}</span>
          </button>
        ) : (
          <GlassSurface
            as="button"
            ref={ref}
            id={control.id}
            radius="pill"
            material="regular"
            elevation="raised"
            specular="edge"
            interactive
            disabled={control.disabled}
            role="button"
            tabIndex={control.disabled ? -1 : 0}
            aria-disabled={control.disabled || undefined}
            onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
              if (control.disabled) return
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                event.currentTarget.click()
              }
            }}
            className={cx(
              'lg-select-trigger lg-datepicker-trigger lg-timepicker-trigger',
              className,
            )}
            aria-label={ariaLabel ? `${ariaLabel}, ${text ?? fallback}` : undefined}
            aria-labelledby={labelledBy}
            aria-describedby={control['aria-describedby']}
            aria-invalid={invalid || undefined}
            data-invalid={invalid ? 'true' : undefined}
          >
            <span id={valueId} data-placeholder={time ? undefined : ''}>
              {text ?? fallback}
            </span>
            <ClockIcon />
          </GlassSurface>
        )}
      </PopoverPrimitive.Trigger>
      {hidden}
      <PopoverContent
        side={side}
        align={align}
        className="lg-datepicker-popover lg-timepicker-popover"
        aria-label={labels.chooseTime}
        onOpenAutoFocus={(event) => {
          // Focus the hour wheel, as iOS puts the wheel under your thumb.
          event.preventDefault()
          const el = event.currentTarget as HTMLElement | null
          el?.querySelector<HTMLElement>('[role="spinbutton"]')?.focus()
        }}
      >
        {wheels}
      </PopoverContent>
    </PopoverPrimitive.Root>
  )
})
