'use client'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import { forwardRef, useId, useMemo, type KeyboardEvent, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { useField, useFieldControlProps } from '../../lib/field'
import { useControllableState } from '../../lib/use-controllable'
import { GlassSurface } from '../GlassSurface'
import { PopoverContent } from '../Popover'
import { Calendar, calendarLabels, type CalendarLabels } from './Calendar'
import { TimeWheels } from '../TimePicker/TimePicker'
import { parseTime, timeOf, withTime as atTime, type TimeOfDay } from '../TimePicker/time'
import {
  isChinese,
  toDate,
  toISODate,
  toISODateTime,
  toRange,
  type DateInput,
  type DateRange,
  type DateRangeInput,
} from './date'

interface DatePickerBase {
  /** `field`: a 44pt glass pill like Select. `compact`: the iOS compact date button. */
  variant?: 'field' | 'compact'
  locale?: string
  weekStartsOn?: number
  min?: DateInput | null
  max?: DateInput | null
  isDateDisabled?: (date: Date) => boolean
  /** Shown when nothing is chosen. */
  placeholder?: ReactNode
  /** How the chosen date reads on the trigger. Defaults to `{ dateStyle: 'medium' }`. */
  formatOptions?: Intl.DateTimeFormatOptions
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Close once a day (or both ends of a range) is chosen. Defaults to true (false with `withTime`). */
  closeOnSelect?: boolean
  /** Form field name: submits `YYYY-MM-DD` (a range submits `name` = start and `name`-end). */
  name?: string
  id?: string
  disabled?: boolean
  required?: boolean
  invalid?: boolean
  /** Accessible name when there is no surrounding Field label. */
  'aria-label'?: string
  /** Accessible name of the calendar popover. Defaults to "Choose date" / "选择日期". */
  calendarLabel?: string
  labels?: Partial<CalendarLabels>
  /** Defaults to the browser's today (see Calendar). */
  today?: DateInput
  className?: string
  side?: 'top' | 'bottom' | 'left' | 'right'
  align?: 'start' | 'center' | 'end'
}

export interface DatePickerSingleProps extends DatePickerBase {
  mode?: 'single'
  /**
   * A `Date` or `YYYY-MM-DD` (use the string when it comes from a Server Component); with
   * `withTime`, `YYYY-MM-DDTHH:mm`.
   */
  value?: DateInput | null
  defaultValue?: DateInput | null
  onValueChange?: (value: Date | null) => void
  /**
   * Choose a time too: time wheels under the calendar, the time on the trigger, and the value
   * (and the form value, `YYYY-MM-DDTHH:mm`) carries it.
   */
  withTime?: boolean
  /** 12 (AM/PM) or 24-hour wheels. Defaults to the locale's. */
  hourCycle?: 12 | 24
  /** Minutes between choices on the wheel, e.g. 5 or 15. Default 1. */
  minuteStep?: number
  /** The time a newly picked day gets when none is set yet. Default `"09:00"`. */
  defaultTime?: string
}

export interface DatePickerRangeProps extends DatePickerBase {
  mode: 'range'
  value?: DateRangeInput
  defaultValue?: DateRangeInput
  onValueChange?: (value: DateRange) => void
}

export type DatePickerProps = DatePickerSingleProps | DatePickerRangeProps

function CalendarIcon() {
  return (
    <svg viewBox="0 0 16 16" className="lg-datepicker-icon" aria-hidden="true">
      <rect
        x="2.25"
        y="3.25"
        width="11.5"
        height="10.5"
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M2.5 6.5h11M5.5 1.75v3M10.5 1.75v3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

const EMPTY: DateRange = { from: null, to: null }

/**
 * A date field that opens the iOS inline calendar in a glass popover. `mode="range"` picks a
 * start and an end. Works inside <Field> like the other controls (label, description, error).
 */
export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(
  function DatePicker(props, ref) {
    const {
      mode = 'single',
      variant = 'field',
      value: valueInput,
      defaultValue: defaultInput,
      onValueChange,
      locale = 'en-US',
      weekStartsOn,
      min: minInput,
      max: maxInput,
      isDateDisabled,
      placeholder,
      formatOptions,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      withTime = false,
      hourCycle,
      minuteStep = 1,
      defaultTime,
      closeOnSelect = !withTime,
      name: nameProp,
      id: idProp,
      disabled: disabledProp,
      required: requiredProp,
      invalid: invalidProp,
      calendarLabel,
      labels,
      today: todayInput,
      className,
      side = 'bottom',
      align = 'start',
      'aria-label': ariaLabel,
    } = props as unknown as Omit<DatePickerBase, 'min' | 'max' | 'today'> & {
      mode?: 'single' | 'range'
      value?: DateInput | null | DateRangeInput
      defaultValue?: DateInput | null | DateRangeInput
      onValueChange?: (v: never) => void
      min?: DateInput | null
      max?: DateInput | null
      today?: DateInput
      withTime?: boolean
      hourCycle?: 12 | 24
      minuteStep?: number
      defaultTime?: string
    }
    const timed = withTime && mode === 'single'
    const toValue = (v: DateInput | null | DateRangeInput | undefined) =>
      mode === 'range'
        ? toRange(v as DateRangeInput | undefined)
        : v === undefined
          ? undefined
          : toDate(v as DateInput | null)
    const valueProp = toValue(valueInput)
    const defaultValue = toValue(defaultInput)
    const min = toDate(minInput)
    const max = toDate(maxInput)
    const today = toDate(todayInput) ?? undefined
    const zh = isChinese(locale)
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
    const [value, setValue] = useControllableState<Date | null | DateRange>(
      valueProp,
      defaultValue ?? (mode === 'range' ? EMPTY : null),
      onValueChange as ((v: Date | null | DateRange) => void) | undefined,
    )
    const [open, setOpen] = useControllableState<boolean>(openProp, defaultOpen, onOpenChange)

    const fmt = useMemo(
      () =>
        new Intl.DateTimeFormat(
          locale,
          formatOptions ??
            (timed
              ? {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                  ...(hourCycle ? { hourCycle: hourCycle === 12 ? 'h12' : 'h23' } : {}),
                }
              : { dateStyle: 'medium' }),
        ),
      [locale, formatOptions, timed, hourCycle],
    )
    const single = mode === 'single' ? ((value as Date | null) ?? null) : null
    const range = mode === 'range' ? ((value as DateRange | null) ?? EMPTY) : EMPTY
    const hasValue = mode === 'single' ? !!single : !!range.from
    let text: string | null = null
    if (single) text = fmt.format(single)
    else if (range.from && range.to) {
      const f = fmt as Intl.DateTimeFormat & { formatRange?: (a: Date, b: Date) => string }
      text = f.formatRange
        ? f.formatRange(range.from, range.to)
        : `${fmt.format(range.from)} – ${fmt.format(range.to)}`
    } else if (range.from) text = `${fmt.format(range.from)} –`

    const fallback =
      placeholder ??
      (mode === 'range' ? (zh ? '选择日期范围' : 'Select dates') : zh ? '选择日期' : 'Select date')

    const startTime: TimeOfDay = parseTime(defaultTime) ?? { hours: 9, minutes: 0 }
    const onCalendarChange = (next: Date | null | DateRange) => {
      // A new day keeps the time already chosen.
      if (timed && next) next = atTime(next as Date, single ? timeOf(single) : startTime)
      setValue(next)
      if (!closeOnSelect) return
      if (mode === 'single' && next) setOpen(false)
      if (mode === 'range' && (next as DateRange).to) setOpen(false)
    }

    const labelledBy =
      field && !ariaLabel ? `${field.labelId} ${valueId}` : ariaLabel ? undefined : undefined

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
              data-placeholder={hasValue ? undefined : ''}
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
              // The glass surface is not a native <button>: give it the button role, a tab stop
              // and Enter/Space, as Button does.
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
              className={cx('lg-select-trigger lg-datepicker-trigger', className)}
              aria-label={ariaLabel ? `${ariaLabel}, ${text ?? fallback}` : undefined}
              aria-labelledby={labelledBy}
              aria-describedby={control['aria-describedby']}
              aria-invalid={invalid || undefined}
              data-invalid={invalid ? 'true' : undefined}
            >
              <span id={valueId} data-placeholder={hasValue ? undefined : ''}>
                {text ?? fallback}
              </span>
              <CalendarIcon />
            </GlassSurface>
          )}
        </PopoverPrimitive.Trigger>
        {control.name ? (
          mode === 'single' ? (
            <input
              type="hidden"
              name={control.name}
              value={single ? (timed ? toISODateTime(single) : toISODate(single)) : ''}
            />
          ) : (
            <>
              <input
                type="hidden"
                name={control.name}
                value={range.from ? toISODate(range.from) : ''}
              />
              <input
                type="hidden"
                name={`${control.name}-end`}
                value={range.to ? toISODate(range.to) : ''}
              />
            </>
          )
        ) : null}
        <PopoverContent
          side={side}
          align={align}
          className="lg-datepicker-popover"
          aria-label={calendarLabel ?? (zh ? '选择日期' : 'Choose date')}
          // The calendar moves focus to the chosen day itself.
          onOpenAutoFocus={(event) => event.preventDefault()}
          // Escape in the month and year wheels goes back to the days, not out of the popover.
          onEscapeKeyDown={(event) => {
            if ((event.target as Element | null)?.closest?.('.lg-calendar-months'))
              event.preventDefault()
          }}
        >
          {mode === 'range' ? (
            <Calendar
              mode="range"
              value={range}
              onValueChange={onCalendarChange}
              locale={locale}
              weekStartsOn={weekStartsOn}
              min={min}
              max={max}
              isDateDisabled={isDateDisabled}
              labels={labels}
              today={today}
              autoFocus
            />
          ) : (
            <Calendar
              value={single}
              onValueChange={onCalendarChange}
              locale={locale}
              weekStartsOn={weekStartsOn}
              min={min}
              max={max}
              isDateDisabled={isDateDisabled}
              labels={labels}
              today={today}
              autoFocus
            />
          )}
          {timed ? (
            <div className="lg-datepicker-time" role="group" aria-labelledby={`${valueId}-time`}>
              <span id={`${valueId}-time`} className="lg-datepicker-time-label">
                {labels?.time ?? calendarLabels(locale).time}
              </span>
              <TimeWheels
                rows={3}
                value={single ? timeOf(single) : null}
                placeholderTime={startTime}
                onValueChange={(t) => setValue(atTime(single ?? today ?? new Date(), t))}
                locale={locale}
                hourCycle={hourCycle}
                minuteStep={minuteStep}
              />
            </div>
          ) : null}
        </PopoverContent>
      </PopoverPrimitive.Root>
    )
  },
)
