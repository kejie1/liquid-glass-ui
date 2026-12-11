/**
 * Plain calendar-date helpers on local `Date`s at midnight. Native `Intl` does the formatting,
 * so there is no date library to ship.
 */

import { parseInstantString, parseWallFields, zonedInstant } from './zone'

export interface DateRange {
  from: Date | null
  to: Date | null
}

/**
 * A day as a `Date` or as `YYYY-MM-DD` (with a time: `YYYY-MM-DDTHH:mm`, wall-clock time in the
 * picker's `timeZone`, local when it has none). A string with an offset (`2026-03-08T14:30:00Z`,
 * `…+08:00`) is an exact instant. Strings are the way to hand a day from a Server Component to a
 * client one: a `Date` made on the server is serialised as an instant, and the browser's time
 * zone may then read it as the day before or after.
 */
export type DateInput = Date | string
export interface DateRangeInput {
  from?: DateInput | null
  to?: DateInput | null
}

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
export const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1)
export const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate()

/** Same day of month `n` months away, clamped to that month's last day (Jan 31 + 1 → Feb 28). */
export function addMonths(d: Date, n: number) {
  const first = new Date(d.getFullYear(), d.getMonth() + n, 1)
  const day = Math.min(d.getDate(), daysInMonth(first.getFullYear(), first.getMonth()))
  return new Date(first.getFullYear(), first.getMonth(), day)
}

export const isSameDay = (a: Date | null | undefined, b: Date | null | undefined) =>
  !!a &&
  !!b &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate()

export const isSameMonth = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()

/** Negative, zero or positive, by calendar day. */
export const compareDays = (a: Date, b: Date) => startOfDay(a).getTime() - startOfDay(b).getTime()

export function clampDay(d: Date, min?: Date | null, max?: Date | null) {
  if (min && compareDays(d, min) < 0) return startOfDay(min)
  if (max && compareDays(d, max) > 0) return startOfDay(max)
  return d
}

/** `YYYY-MM-DD`, the value of `<input type="date">` and of the hidden form input. */
export function toISODate(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Parses `YYYY-MM-DD` as a local date; anything else is null. */
export function parseISODate(value: string | null | undefined) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '')
  if (!m) return null
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return d.getMonth() === Number(m[2]) - 1 ? d : null
}

/** 0 = Sunday … 6 = Saturday. US, Canada, Japan, Israel and a few more start on Sunday. */
export function weekStartFor(locale: string): number {
  try {
    const info =
      (
        new Intl.Locale(locale) as Intl.Locale & {
          getWeekInfo?: () => { firstDay: number }
          weekInfo?: { firstDay: number }
        }
      ).getWeekInfo?.() ?? (new Intl.Locale(locale) as { weekInfo?: { firstDay: number } }).weekInfo
    if (info?.firstDay) return info.firstDay % 7
  } catch {
    // Unknown locale or no Intl.Locale: fall through to the region table.
  }
  const region = /-([A-Z]{2})\b/.exec(locale)?.[1] ?? (/^en$/i.test(locale) ? 'US' : '')
  return ['US', 'CA', 'JP', 'IL', 'BR', 'MX', 'PH', 'TW', 'HK', 'KR', 'SA'].includes(region) ? 0 : 1
}

/** Weeks of the month as rows of 7 cells; days of other months are null. */
export function monthGrid(month: Date, weekStartsOn: number, fixedWeeks = false) {
  const first = startOfMonth(month)
  const lead = (first.getDay() - weekStartsOn + 7) % 7
  const count = daysInMonth(first.getFullYear(), first.getMonth())
  const cells: (Date | null)[] = Array.from({ length: lead }, () => null)
  for (let d = 1; d <= count; d++) cells.push(new Date(first.getFullYear(), first.getMonth(), d))
  const total = fixedWeeks ? 42 : Math.ceil(cells.length / 7) * 7
  while (cells.length < total) cells.push(null)
  const weeks: (Date | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

export const isChinese = (locale: string) => /^zh\b/i.test(locale)

/** `YYYY-MM-DDTHH:mm`, local, the value of `<input type="datetime-local">`. */
export function toISODateTime(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${toISODate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** Parses `YYYY-MM-DDTHH:mm` (optionally `:ss`) as local time; a plain date is midnight. */
export function parseISODateTime(value: string | null | undefined) {
  const m = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}):(\d{2})(?::\d{2})?)?$/.exec(value ?? '')
  if (!m) return null
  const day = parseISODate(m[1])
  if (!day) return null
  if (m[2] === undefined) return day
  const h = Number(m[2])
  const min = Number(m[3])
  if (h > 23 || min > 59) return null
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, min)
}

/**
 * An instant from a `Date`, or from a string: `YYYY-MM-DD` / `YYYY-MM-DDTHH:mm` read as
 * wall-clock time in `timeZone` (the local zone when omitted), or a string with an offset (`Z`,
 * `+08:00`), which is already an exact instant. Anything else (or an invalid Date) is null.
 */
export function toDate(value: DateInput | null | undefined, timeZone?: string): Date | null {
  if (value == null) return null
  if (typeof value !== 'string') return Number.isNaN(value.getTime()) ? null : value
  const instant = parseInstantString(value)
  if (instant) return instant
  if (!timeZone) return parseISODateTime(value)
  const f = parseWallFields(value)
  return f ? zonedInstant({ ...f, seconds: 0 }, timeZone) : null
}

/** A range whose ends may be strings, as a range of `Date`s. */
export function toRange(
  value: DateRangeInput | null | undefined,
  timeZone?: string,
): DateRange | undefined {
  if (!value) return undefined
  return { from: toDate(value.from, timeZone), to: toDate(value.to, timeZone) }
}
