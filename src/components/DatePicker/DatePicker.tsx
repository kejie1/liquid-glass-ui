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
import { parseTime, type TimeOfDay } from '../TimePicker/time'
import {
  isChinese,
  toDate,
  toRange,
  type DateInput,
  type DateRange,
  type DateRangeInput,
} from './date'
import {
  formatZonedISO,
  localTimeZone,
  resolveTimeZone,
  wallFields,
  zonedInstant,
  type WallFields,
} from './zone'

interface DatePickerBase {
  /** `field`: a 44pt glass pill like Select. `compact`: the iOS compact date button. */
  variant?: 'field' | 'compact'
  locale?: string
  weekStartsOn?: number
  /** Earliest and latest selectable days (compared by calendar day, in `timeZone`). */
  min?: DateInput | null
  max?: DateInput | null
  /**
   * Return true to make a day unavailable. The `Date` is that calendar day at local midnight:
   * read it with `getDay()`, `getDate()` … whatever `timeZone` is.
   */
  isDateDisabled?: (date: Date) => boolean
  /**
   * IANA time zone, e.g. `"Asia/Shanghai"` or `"America/New_York"`. Everything the picker reads
   * off a clock is read in this zone: which day is today, the days of `min` / `max` / `today`
   * and of the value, the text on the trigger (and the time wheels) and the form value.
   *
   * With it, a `Date` is an exact instant (a `Date` from the server renders the same everywhere)
   * and so is what `onValueChange` returns: the picked day at the time on the wheels (start of
   * the day without `withTime`) read on the zone's clock. A time that daylight saving skips moves
   * forward by the gap (02:30 → 03:30), one that happens twice is the first (summer time).
   * Strings without an offset (`YYYY-MM-DD`, `YYYY-MM-DDTHH:mm`) are wall-clock time in the
   * zone, those with one (`…Z`, `…+08:00`) are instants. Defaults to the browser's local zone;
   * an unknown name falls back to it.
   */
  timeZone?: string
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
   * `withTime`, `YYYY-MM-DDTHH:mm`. See `timeZone` for how each is read.
   */
  value?: DateInput | null
  defaultValue?: DateInput | null
  /**
   * `details` has the same choice as strings: `value` (`YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` with
   * `withTime`: wall-clock in `details.timeZone`) and `iso` (with the zone's UTC offset, e.g.
   * `2026-12-18T09:30:00+08:00`). Both are null when cleared.
   */
  onValueChange?: (value: Date | null, details: DatePickerChangeDetails) => void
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
  /** The ends are the start of their day in `timeZone`; `details` has them as strings too. */
  onValueChange?: (value: DateRange, details: DatePickerRangeChangeDetails) => void
}

/** The chosen value as strings, next to the `Date` that `onValueChange` receives. */
export interface DatePickerChangeDetails {
  /** The zone the value was read in: the `timeZone` prop, else the browser's. */
  timeZone: string | undefined
  /** Wall-clock `YYYY-MM-DD` (`YYYY-MM-DDTHH:mm` with `withTime`) in that zone. */
  value: string | null
  /** The instant with that zone's offset: `2026-12-18T09:30:00+08:00`. */
  iso: string | null
}

export interface DatePickerRangeChangeDetails {
  timeZone: string | undefined
  value: { from: string | null; to: string | null }
  iso: { from: string | null; to: string | null }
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

const pad = (n: number, width = 2) => String(n).padStart(width, '0')
/** `YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` when timed: the wall clock of the instant in the zone. */
function stringOf(date: Date, timed: boolean, timeZone?: string) {
  const w = wallFields(date, timeZone)
  const day = `${pad(w.year, 4)}-${pad(w.month)}-${pad(w.day)}`
  return timed ? `${day}T${pad(w.hours)}:${pad(w.minutes)}` : day
}
const timeOfFields = (w: WallFields): TimeOfDay => ({ hours: w.hours, minutes: w.minutes })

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
      timeZone: zoneProp,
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
      onValueChange?: (v: never, details: never) => void
      min?: DateInput | null
      max?: DateInput | null
      today?: DateInput
      withTime?: boolean
      hourCycle?: 12 | 24
      minuteStep?: number
      defaultTime?: string
    }
    const timed = withTime && mode === 'single'
    // Values are instants. With a zone, strings are read on its clock and everything shown or
    // submitted is read off the zone's clock; without one, the browser's.
    const tz = resolveTimeZone(zoneProp)
    const toValue = (v: DateInput | null | DateRangeInput | undefined) =>
      mode === 'range'
        ? toRange(v as DateRangeInput | undefined, tz)
        : v === undefined
          ? undefined
          : toDate(v as DateInput | null, tz)
    const valueProp = toValue(valueInput)
    const defaultValue = toValue(defaultInput)
    const min = toDate(minInput, tz)
    const max = toDate(maxInput, tz)
    const today = toDate(todayInput, tz) ?? undefined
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
      (v) => {
        const text = (d: Date | null) => (d ? stringOf(d, timed, tz) : null)
        const iso = (d: Date | null) => (d ? formatZonedISO(d, tz) : null)
        const change = onValueChange as ((v: unknown, details: unknown) => void) | undefined
        if (!change) return
        const zone = tz ?? localTimeZone()
        if (mode === 'range') {
          const r = v as DateRange
          change(r, {
            timeZone: zone,
            value: { from: text(r.from), to: text(r.to) },
            iso: { from: iso(r.from), to: iso(r.to) },
          })
        } else
          change(v, { timeZone: zone, value: text(v as Date | null), iso: iso(v as Date | null) })
      },
    )
    const [open, setOpen] = useControllableState<boolean>(openProp, defaultOpen, onOpenChange)

    const fmt = useMemo(() => {
      const options: Intl.DateTimeFormatOptions =
        formatOptions ??
        (timed
          ? {
              dateStyle: 'medium',
              timeStyle: 'short',
              ...(hourCycle ? { hourCycle: hourCycle === 12 ? 'h12' : 'h23' } : {}),
            }
          : { dateStyle: 'medium' })
      return new Intl.DateTimeFormat(locale, tz ? { timeZone: tz, ...options } : options)
    }, [locale, formatOptions, timed, hourCycle, tz])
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
      // A new day keeps the time already chosen (read on the zone's clock).
      if (timed && next) {
        const { year, month, day } = wallFields(next as Date, tz)
        const t = single ? timeOfFields(wallFields(single, tz)) : startTime
        next = zonedInstant({ year, month, day, hours: t.hours, minutes: t.minutes }, tz)
      }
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
              value={single ? stringOf(single, timed, tz) : ''}
            />
          ) : (
            <>
              <input
                type="hidden"
                name={control.name}
                value={range.from ? stringOf(range.from, false, tz) : ''}
              />
              <input
                type="hidden"
                name={`${control.name}-end`}
                value={range.to ? stringOf(range.to, false, tz) : ''}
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
              timeZone={tz}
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
              timeZone={tz}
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
                value={single ? timeOfFields(wallFields(single, tz)) : null}
                placeholderTime={startTime}
                onValueChange={(t) => {
                  const { year, month, day } = wallFields(single ?? today ?? new Date(), tz)
                  setValue(
                    zonedInstant({ year, month, day, hours: t.hours, minutes: t.minutes }, tz),
                  )
                }}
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
