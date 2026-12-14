'use client'
import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react'
import { cx } from '../../lib/cx'
import { useControllableState } from '../../lib/use-controllable'
import {
  addDays,
  addMonths,
  clampDay,
  compareDays,
  isChinese,
  isSameDay,
  isSameMonth,
  monthGrid,
  startOfDay,
  startOfMonth,
  weekStartFor,
  toDate,
  toRange,
  type DateInput,
  type DateRange,
  type DateRangeInput,
} from './date'
import { calendarLabels, type CalendarLabels } from './labels'
import { localDayToInstant, resolveTimeZone, zonedDayAsLocal } from './zone'
import { Wheel } from '../TimePicker/Wheel'

export { calendarLabels, type CalendarLabels } from './labels'

interface CalendarBase extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  /**
   * BCP 47 locale for month and weekday names and day labels, e.g. `zh-CN` or `en-US`; a `zh`
   * locale also gets Chinese built-in labels.
   * @default 'en-US'
   */
  locale?: string
  /** 0 = Sunday … 6 = Saturday. Defaults to the locale's first day of the week. */
  weekStartsOn?: number
  /** The month shown (controlled), any day in it. */
  month?: Date
  /**
   * The month shown first (uncontrolled), any day in it. Defaults to the month of the value,
   * else of `today`.
   */
  defaultMonth?: Date
  /** Called with the first day of the month when the shown month changes. */
  onMonthChange?: (month: Date) => void
  /**
   * Earliest selectable day: a `Date` (an instant, read in `timeZone`) or `YYYY-MM-DD`. Compared
   * by calendar day, never by time. `null` or unset: no limit.
   */
  min?: DateInput | null
  /** Latest selectable day; read and compared like `min`. */
  max?: DateInput | null
  /**
   * Return true to make a day unavailable. The `Date` is that calendar day at local midnight:
   * read it with `getDay()`, `getDate()` … whatever `timeZone` is.
   */
  isDateDisabled?: (date: Date) => boolean
  /**
   * IANA time zone (e.g. `"Asia/Shanghai"`) the calendar works in. Today, the days of `value`,
   * `min`, `max` and `today` (when they are `Date`s, i.e. instants) are the days on the wall
   * clock of that zone, and `onValueChange` gives the start of the chosen day in that zone as an
   * instant. Strings without an offset are wall-clock days in the zone. Defaults to the
   * browser's local zone (an unknown name falls back to it too). `month` and `defaultMonth`
   * are plain calendar months, read by their local fields.
   */
  timeZone?: string
  /**
   * Always draw six weeks, so the height does not change between months.
   * @default false
   */
  fixedWeeks?: boolean
  /**
   * The day drawn as today (accent). Defaults to the real today, which only the browser knows:
   * a server-rendered calendar draws no "today" until it hydrates (and an empty one, when
   * nothing else says which month to show), so pass `today`, a value or `defaultMonth` for a
   * fully server-rendered calendar. With `timeZone`, "today" is the day it is in that zone.
   */
  today?: DateInput
  /**
   * Replaces some of the built-in accessible labels (previous / next month, today, the month and
   * year wheels). Defaults to English, or Chinese for a `zh` locale.
   */
  labels?: Partial<CalendarLabels>
  /**
   * Focus the selected day (or today) on mount, e.g. when it opens in a popover.
   * @default false
   */
  autoFocus?: boolean
  /**
   * Start on the month and year wheels instead of the days (the title toggles them).
   * @default 'days'
   */
  defaultView?: 'days' | 'months'
}

export interface CalendarSingleProps extends CalendarBase {
  /**
   * `single` picks one day; `range` picks a start and an end (`value` becomes `{ from, to }`).
   * @default 'single'
   */
  mode?: 'single'
  /**
   * The selected day (controlled; `null` for none): a `Date` (an instant, read in `timeZone`) or
   * `YYYY-MM-DD`.
   */
  value?: DateInput | null
  /** The initially selected day (uncontrolled); same forms as `value`. */
  defaultValue?: DateInput | null
  /**
   * Called with the picked day: the start of that day in `timeZone` (local midnight without
   * one).
   */
  onValueChange?: (value: Date | null) => void
}

export interface CalendarRangeProps extends CalendarBase {
  /** `range`: pick a start and an end day. */
  mode: 'range'
  /** The selected range (controlled): `{ from, to }`, each a `Date`, `YYYY-MM-DD` or `null`. */
  value?: DateRangeInput
  /** The initially selected range (uncontrolled); same forms as `value`. */
  defaultValue?: DateRangeInput
  /**
   * Called on each pick: `{ from, to: null }` after the first, `{ from, to }` after the second
   * (a day before `from` starts again). The ends are the start of their day in `timeZone`.
   */
  onValueChange?: (value: DateRange) => void
}

export type CalendarProps = CalendarSingleProps | CalendarRangeProps

function Chevron({ dir, className }: { dir: 'left' | 'right'; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
      <path
        d={dir === 'left' ? 'M10 3.5 5.5 8l4.5 4.5' : 'm6 3.5 4.5 4.5L6 12.5'}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const EMPTY_RANGE: DateRange = { from: null, to: null }

const CalendarView = forwardRef<
  HTMLDivElement,
  CalendarProps & { today: Date; showToday: boolean }
>(function CalendarView(props, ref) {
  const {
    mode = 'single',
    value: valueProp,
    defaultValue,
    onValueChange,
    locale = 'en-US',
    weekStartsOn: weekStartProp,
    month: monthProp,
    defaultMonth,
    onMonthChange,
    min,
    max,
    isDateDisabled,
    fixedWeeks = false,
    today,
    showToday,
    labels: labelsProp,
    autoFocus = false,
    defaultView = 'days',
    className,
    ...rest
  } = props as unknown as Omit<CalendarBase, 'min' | 'max' | 'today'> & {
    mode?: 'single' | 'range'
    value?: Date | null | DateRange
    defaultValue?: Date | null | DateRange
    onValueChange?: (value: never) => void
    min?: Date | null
    max?: Date | null
    today: Date
    showToday: boolean
  }
  const labels = { ...calendarLabels(locale), ...labelsProp }
  const weekStartsOn = weekStartProp ?? weekStartFor(locale)

  const [value, setValue] = useControllableState<Date | null | DateRange>(
    valueProp,
    defaultValue ?? (mode === 'range' ? EMPTY_RANGE : null),
    onValueChange as ((v: Date | null | DateRange) => void) | undefined,
  )
  const single = mode === 'single' ? ((value as Date | null) ?? null) : null
  const range = mode === 'range' ? ((value as DateRange | null) ?? EMPTY_RANGE) : EMPTY_RANGE
  const anchor = single ?? range.from ?? today

  const [month, setMonthState] = useControllableState<Date>(
    monthProp,
    startOfMonth(defaultMonth ?? anchor),
    onMonthChange,
  )
  const [focused, setFocused] = useState<Date>(() =>
    isSameMonth(anchor, month) ? anchor : startOfMonth(month),
  )
  const [hovered, setHovered] = useState<Date | null>(null)
  const focusDay = isSameMonth(focused, month) ? focused : startOfMonth(month)
  const pendingFocus = useRef(autoFocus)
  const gridRef = useRef<HTMLTableElement>(null)
  const titleRef = useRef<HTMLButtonElement>(null)
  const monthsRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const monthsId = useId()
  // `months`: the month and year wheels, opened from the title as on iOS.
  const [view, setView] = useState<'days' | 'months'>(defaultView)
  const focusWheel = useRef(false)
  useEffect(() => {
    if (view !== 'months' || !focusWheel.current) return
    focusWheel.current = false
    monthsRef.current?.querySelector<HTMLElement>('[role="spinbutton"]')?.focus()
  }, [view])

  useEffect(() => {
    if (!pendingFocus.current) return
    pendingFocus.current = false
    gridRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus()
  })

  const disabled = (d: Date) =>
    (min != null && compareDays(d, min) < 0) ||
    (max != null && compareDays(d, max) > 0) ||
    Boolean(isDateDisabled?.(d))

  const showMonth = (next: Date) => {
    const m = startOfMonth(next)
    if (!isSameMonth(m, month)) setMonthState(m)
  }

  const fmtTitle = useMemo(
    () => new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long' }),
    [locale],
  )
  const fmtDay = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    [locale],
  )
  const fmtNum = useMemo(() => new Intl.DateTimeFormat(locale, { day: 'numeric' }), [locale])
  const weekdays = useMemo(() => {
    const short = new Intl.DateTimeFormat(locale, {
      weekday: isChinese(locale) ? 'narrow' : 'short',
    })
    const long = new Intl.DateTimeFormat(locale, { weekday: 'long' })
    // 2023-01-01 was a Sunday.
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(2023, 0, 1 + ((weekStartsOn + i) % 7))
      return { short: short.format(d), long: long.format(d) }
    })
  }, [locale, weekStartsOn])

  const pick = (d: Date) => {
    if (disabled(d)) return
    setFocused(d)
    if (mode === 'single') {
      setValue(d)
      return
    }
    const { from, to } = range
    if (!from || to || compareDays(d, from) < 0) setValue({ from: d, to: null })
    else setValue({ from, to: d })
  }

  const move = (next: Date) => {
    const target = clampDay(next, min, max)
    setFocused(target)
    showMonth(target)
    pendingFocus.current = true
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const d = focusDay
    const col = (d.getDay() - weekStartsOn + 7) % 7
    const keys: Record<string, () => Date> = {
      ArrowLeft: () => addDays(d, -1),
      ArrowRight: () => addDays(d, 1),
      ArrowUp: () => addDays(d, -7),
      ArrowDown: () => addDays(d, 7),
      Home: () => addDays(d, -col),
      End: () => addDays(d, 6 - col),
      PageUp: () => addMonths(d, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(d, event.shiftKey ? 12 : 1),
    }
    if (event.key in keys) {
      event.preventDefault()
      move(keys[event.key]())
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      pick(d)
    }
  }

  const prevDisabled = min != null && compareDays(startOfMonth(month), min) <= 0
  const nextDisabled = max != null && compareDays(addMonths(startOfMonth(month), 1), max) > 0
  const stepMonth = (n: number) => {
    const next = addMonths(startOfMonth(month), n)
    setMonthState(next)
    setFocused(clampDay(isSameMonth(focused, next) ? focused : next, min, max))
  }

  // Range preview while choosing the end.
  const rangeEnd =
    range.from && !range.to && hovered && compareDays(hovered, range.from) >= 0 ? hovered : range.to
  const inRange = (d: Date) =>
    !!range.from && !!rangeEnd && compareDays(d, range.from) > 0 && compareDays(d, rangeEnd) < 0

  const weeks = monthGrid(month, weekStartsOn, fixedWeeks)

  // Month and year wheels. Years run from min/max when given, else 1900–2100 (and the shown one).
  const fmtMonthName = useMemo(() => new Intl.DateTimeFormat(locale, { month: 'long' }), [locale])
  const monthOptions = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        value: i,
        label: fmtMonthName.format(new Date(2023, i, 1)),
      })),
    [fmtMonthName],
  )
  const year = month.getFullYear()
  const firstYear = min ? min.getFullYear() : Math.min(1900, year)
  const lastYear = max ? max.getFullYear() : Math.max(2100, year)
  const fmtYear = useMemo(() => new Intl.DateTimeFormat(locale, { year: 'numeric' }), [locale])
  const yearOptions = useMemo(
    () =>
      Array.from({ length: lastYear - firstYear + 1 }, (_, i) => ({
        value: firstYear + i,
        label: fmtYear.format(new Date(firstYear + i, 6, 1)),
      })),
    [firstYear, lastYear, fmtYear],
  )
  const jumpTo = (y: number, m: number) => {
    let next = new Date(y, m, 1)
    if (min && compareDays(addMonths(next, 1), startOfMonth(min)) <= 0) next = startOfMonth(min)
    if (max && compareDays(next, max) > 0) next = startOfMonth(max)
    setMonthState(next)
    const day = Math.min(
      focusDay.getDate(),
      new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate(),
    )
    setFocused(clampDay(new Date(next.getFullYear(), next.getMonth(), day), min, max))
  }
  const toggleView = (focusAfter = false) => {
    if (view === 'days') {
      focusWheel.current = focusAfter
      setView('months')
    } else {
      setView('days')
      if (focusAfter) pendingFocus.current = true
    }
  }
  const onMonthsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      // Back to the days, without closing a surrounding popover.
      event.preventDefault()
      event.stopPropagation()
      setView('days')
      titleRef.current?.focus()
    } else if (event.key === 'Enter') {
      event.preventDefault()
      toggleView(true)
    }
  }

  return (
    <div
      ref={ref}
      className={cx('lg-calendar', className)}
      data-mode={mode}
      onMouseLeave={() => setHovered(null)}
      {...rest}
    >
      <div className="lg-calendar-header">
        <h2 className="lg-calendar-heading">
          <button
            ref={titleRef}
            type="button"
            className="lg-calendar-title"
            aria-expanded={view === 'months'}
            aria-controls={view === 'months' ? monthsId : undefined}
            aria-label={`${fmtTitle.format(month)}, ${labels.chooseMonthYear}`}
            onClick={() => toggleView()}
            onKeyDown={(event) => {
              // Keyboard users land on the first wheel (a click keeps the focus here).
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                toggleView(true)
              }
            }}
          >
            <span id={titleId} aria-live="polite">
              {fmtTitle.format(month)}
            </span>
            <Chevron dir="right" className="lg-calendar-title-chevron" />
          </button>
        </h2>
        <div className="lg-calendar-nav" hidden={view === 'months'}>
          <button
            type="button"
            className="lg-calendar-navbtn"
            aria-label={labels.previousMonth}
            disabled={prevDisabled}
            onClick={() => stepMonth(-1)}
          >
            <Chevron dir="left" />
          </button>
          <button
            type="button"
            className="lg-calendar-navbtn"
            aria-label={labels.nextMonth}
            disabled={nextDisabled}
            onClick={() => stepMonth(1)}
          >
            <Chevron dir="right" />
          </button>
        </div>
      </div>
      {view === 'months' ? (
        <div
          ref={monthsRef}
          id={monthsId}
          className="lg-calendar-months"
          role="group"
          aria-label={labels.chooseMonthYear}
          onKeyDown={onMonthsKeyDown}
        >
          <Wheel
            options={monthOptions}
            value={month.getMonth()}
            onValueChange={(m) => jumpTo(year, m)}
            aria-label={labels.month}
            className="lg-wheel-month"
          />
          <Wheel
            options={yearOptions}
            value={year}
            onValueChange={(y) => jumpTo(y, month.getMonth())}
            aria-label={labels.year}
          />
        </div>
      ) : (
        <table
          ref={gridRef}
          role="grid"
          className="lg-calendar-grid"
          aria-labelledby={titleId}
          aria-multiselectable={mode === 'range' || undefined}
          onKeyDown={onKeyDown}
        >
          <thead>
            <tr>
              {weekdays.map((w) => (
                <th key={w.long} scope="col" abbr={w.long} className="lg-calendar-weekday">
                  <span aria-hidden="true">{w.short}</span>
                  <span className="lg-sr-only">{w.long}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, wi) => (
              <tr key={wi}>
                {week.map((d, di) => {
                  if (!d) return <td key={di} className="lg-calendar-cell" aria-hidden="true" />
                  const isToday = showToday && isSameDay(d, today)
                  const off = disabled(d)
                  const isStart = mode === 'range' && isSameDay(d, range.from)
                  const isEnd = mode === 'range' && !!rangeEnd && isSameDay(d, rangeEnd)
                  const selected =
                    mode === 'single'
                      ? isSameDay(d, single)
                      : isStart || (isEnd && !!range.to) || (inRange(d) && !!range.to)
                  const band =
                    mode === 'range' &&
                    (inRange(d) ||
                      ((isStart || isEnd) && !!rangeEnd && !isSameDay(range.from, rangeEnd)))
                  return (
                    <td
                      key={di}
                      role="gridcell"
                      aria-selected={selected}
                      className="lg-calendar-cell"
                      data-band={band ? (isStart ? 'start' : isEnd ? 'end' : 'middle') : undefined}
                      data-preview={band && !range.to ? '' : undefined}
                    >
                      <button
                        type="button"
                        className="lg-calendar-day"
                        tabIndex={isSameDay(d, focusDay) ? 0 : -1}
                        disabled={off}
                        data-today={isToday ? '' : undefined}
                        data-selected={
                          mode === 'single'
                            ? isSameDay(d, single)
                              ? ''
                              : undefined
                            : isStart || (isEnd && !!range.to)
                              ? ''
                              : undefined
                        }
                        data-endpoint={isStart || isEnd ? '' : undefined}
                        aria-label={`${fmtDay.format(d)}${isToday ? `, ${labels.today}` : ''}`}
                        aria-current={isToday ? 'date' : undefined}
                        onClick={() => pick(d)}
                        onFocus={() => setFocused(d)}
                        onMouseEnter={() => setHovered(d)}
                      >
                        {fmtNum.format(d).replace(/日$/, '')}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
})

const noSubscribe = () => () => {}
/** The start of the browser's today as a timestamp; null while rendering on the server. */
const readToday = () => startOfDay(new Date()).getTime()
const serverToday = () => null
/** The same, in a zone. One function per zone: `useSyncExternalStore` wants a stable one. */
const zonedReaders = new Map<string, () => number>()
function todayReader(timeZone: string | undefined) {
  if (!timeZone) return readToday
  let read = zonedReaders.get(timeZone)
  if (!read) {
    read = () => zonedDayAsLocal(new Date(), timeZone).getTime()
    zonedReaders.set(timeZone, read)
  }
  return read
}

/**
 * The iOS inline calendar: month title, accent chevrons, weekday initials and a grid of days.
 * Today is drawn in the accent colour; the chosen day is an accent disc. With `mode="range"`
 * the first click picks the start, the second the end, and the days between are tinted.
 *
 * Days are `Date`s or `YYYY-MM-DD` strings (use strings when the value comes from a Server
 * Component). Which day is "today" is only known in the browser: pass `today` to render it on
 * the server, otherwise it appears when the page hydrates.
 *
 * Keyboard (WAI-ARIA date grid): arrows move a day or a week, Home/End go to the start or end
 * of the week, PageUp/PageDown change month (with Shift, year), Enter or Space picks the day.
 */
export const Calendar = forwardRef<HTMLDivElement, CalendarProps>(function Calendar(props, ref) {
  const { timeZone: zoneProp, ...raw } = props as unknown as Omit<
    CalendarBase,
    'min' | 'max' | 'today'
  > & {
    mode?: 'single' | 'range'
    value?: DateInput | null | DateRangeInput
    defaultValue?: DateInput | null | DateRangeInput
    min?: DateInput | null
    max?: DateInput | null
    today?: DateInput
    onValueChange?: (value: never) => void
  }
  const tz = resolveTimeZone(zoneProp)
  const range = raw.mode === 'range'
  // The calendar itself works on local-midnight days. In a zone, instants are turned into the
  // zone's calendar days on the way in, and chosen days back into instants on the way out.
  const day = (d: Date | null | undefined) => (d && tz ? zonedDayAsLocal(d, tz) : d)
  const normalize = (v: DateInput | null | DateRangeInput | undefined) => {
    if (range) {
      const r = toRange(v as DateRangeInput | undefined, tz)
      return r && tz ? { from: day(r.from) ?? null, to: day(r.to) ?? null } : r
    }
    return v === undefined ? undefined : day(toDate(v as DateInput | null, tz))
  }
  const emit = raw.onValueChange
  const onValueChange = tz
    ? (v: Date | null | DateRange) => {
        const inst = (d: Date | null) => (d ? localDayToInstant(d, tz) : null)
        ;(emit as ((v: Date | null | DateRange) => void) | undefined)?.(
          range
            ? { from: inst((v as DateRange).from), to: inst((v as DateRange).to) }
            : inst(v as Date | null),
        )
      }
    : emit
  const value = normalize(raw.value)
  const defaultValue = normalize(raw.defaultValue)

  // Today is the one thing the server cannot know. Before hydration the server and the first
  // client render agree on "unknown"; the real day arrives right after.
  const explicit = toDate(raw.today, tz)
  const clientToday = useSyncExternalStore(noSubscribe, todayReader(tz), serverToday)
  const today = explicit
    ? tz
      ? zonedDayAsLocal(explicit, tz)
      : startOfDay(explicit)
    : clientToday === null
      ? null
      : new Date(clientToday)

  const first = (v: unknown) =>
    range ? (v as DateRange | undefined)?.from : (v as Date | null | undefined)
  const anchor = first(value) ?? first(defaultValue) ?? raw.month ?? raw.defaultMonth ?? null
  if (!today && !anchor) {
    // Nothing says which month to draw yet: an empty frame, identical on server and client.
    const { className, ...divProps } = raw as unknown as HTMLAttributes<HTMLDivElement>
    return (
      <div
        ref={ref}
        className={cx('lg-calendar', className)}
        aria-busy="true"
        {...divProps}
        style={{ minHeight: 300, ...divProps.style }}
      />
    )
  }
  return (
    <CalendarView
      {...(raw as unknown as CalendarProps)}
      ref={ref}
      value={value as never}
      defaultValue={defaultValue as never}
      onValueChange={onValueChange as never}
      min={day(toDate(raw.min, tz))}
      max={day(toDate(raw.max, tz))}
      today={today ?? (anchor as Date)}
      showToday={today !== null}
    />
  )
})
