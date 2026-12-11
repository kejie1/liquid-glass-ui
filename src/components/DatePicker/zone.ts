/**
 * Time-zone arithmetic with native `Intl` only (no date library): the wall-clock fields of an
 * instant in an IANA zone, and the instant of a wall-clock time in a zone.
 *
 * Every function takes an optional zone. Without one it works in the browser's local zone with
 * the plain `Date` getters, so callers can use the same code for both.
 *
 * Daylight-saving rule when a wall-clock time is turned into an instant (the same one `new Date(y,
 * m, d, h, min)` and Temporal's `"compatible"` use):
 * - a time that does not exist (the clocks skipped it) moves forward by the length of the gap, so
 *   02:30 on the spring-forward day in New York becomes 03:30 EDT;
 * - a time that happens twice (the clocks went back) is the first one, still on summer time.
 */

export interface WallFields {
  year: number
  /** 1–12. */
  month: number
  day: number
  hours: number
  minutes: number
  seconds: number
}

const DAY = 86_400_000

const formats = new Map<string, Intl.DateTimeFormat | null>()
function zoneFormat(timeZone: string): Intl.DateTimeFormat | null {
  let f = formats.get(timeZone)
  if (f === undefined) {
    try {
      f = new Intl.DateTimeFormat('en-US', {
        timeZone,
        calendar: 'gregory',
        numberingSystem: 'latn',
        hourCycle: 'h23',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
      })
    } catch {
      f = null
    }
    formats.set(timeZone, f)
  }
  return f
}

/** Whether `timeZone` is an IANA zone name this runtime knows ("Asia/Shanghai", "UTC" …). */
export function isValidTimeZone(timeZone: string | null | undefined): timeZone is string {
  return !!timeZone && zoneFormat(timeZone) !== null
}

const warned = new Set<string>()
/**
 * The zone to compute in: `timeZone` when it is valid, otherwise `undefined` (the browser's local
 * zone). An unknown name is reported once in development rather than throwing during render.
 */
export function resolveTimeZone(timeZone: string | null | undefined): string | undefined {
  if (!timeZone) return undefined
  if (isValidTimeZone(timeZone)) return timeZone
  if (!warned.has(timeZone)) {
    warned.add(timeZone)
    console.warn(`liquid-glass: unknown time zone "${timeZone}"; using the local time zone.`)
  }
  return undefined
}

/** The browser's own zone name, e.g. "Asia/Shanghai" (undefined when the runtime hides it). */
export function localTimeZone(): string | undefined {
  try {
    return new Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch {
    return undefined
  }
}

/** `Date.UTC` that also takes years 0–99 literally. */
function utc(y: number, m: number, d: number, h = 0, mi = 0, s = 0) {
  const t = new Date(Date.UTC(2000, m - 1, d, h, mi, s))
  t.setUTCFullYear(y)
  return t.getTime()
}

/** The wall clock of an instant in a zone (or in the local zone). */
export function wallFields(date: Date, timeZone?: string): WallFields {
  const f = timeZone ? zoneFormat(timeZone) : null
  if (!f) {
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      hours: date.getHours(),
      minutes: date.getMinutes(),
      seconds: date.getSeconds(),
    }
  }
  const out: Record<string, number> = {}
  for (const p of f.formatToParts(date)) if (p.type !== 'literal') out[p.type] = Number(p.value)
  return {
    year: out.year,
    month: out.month,
    day: out.day,
    hours: out.hour % 24,
    minutes: out.minute,
    seconds: out.second,
  }
}

/** The zone's offset from UTC at an instant, in milliseconds (+8 h for Shanghai). */
export function zoneOffsetMs(date: Date, timeZone?: string): number {
  if (!timeZone) return -date.getTimezoneOffset() * 60_000
  const w = wallFields(date, timeZone)
  return (
    utc(w.year, w.month, w.day, w.hours, w.minutes, w.seconds) -
    Math.floor(date.getTime() / 1000) * 1000
  )
}

/** The instant at which a zone's wall clock reads this date and time (see the DST rule above). */
export function zonedInstant(
  fields: Pick<WallFields, 'year' | 'month' | 'day'> & Partial<WallFields>,
  timeZone?: string,
): Date {
  const { year, month, day, hours = 0, minutes = 0, seconds = 0 } = fields
  if (!timeZone || !zoneFormat(timeZone))
    return new Date(year, month - 1, day, hours, minutes, seconds)
  const guess = utc(year, month, day, hours, minutes, seconds)
  // The offsets a day either side bracket any single transition around the wanted time.
  const before = zoneOffsetMs(new Date(guess - DAY), timeZone)
  const after = zoneOffsetMs(new Date(guess + DAY), timeZone)
  if (before === after) return new Date(guess - before)
  const valid = [before, after].filter((o) => zoneOffsetMs(new Date(guess - o), timeZone) === o)
  // Twice (clocks went back): the earlier instant, i.e. the larger offset. Never (clocks
  // jumped forward): read it with the old offset, which lands one gap later on the new one.
  if (valid.length === 0) return new Date(guess - before)
  return new Date(guess - Math.max(...valid))
}

/** The start of the calendar day the instant falls on, in the zone. */
export function startOfZonedDay(date: Date, timeZone?: string): Date {
  const { year, month, day } = wallFields(date, timeZone)
  return zonedInstant({ year, month, day }, timeZone)
}

/** A local-midnight `Date` carrying the zone's calendar day of an instant (the calendar's own model). */
export function zonedDayAsLocal(date: Date, timeZone: string): Date {
  const { year, month, day } = wallFields(date, timeZone)
  return new Date(year, month - 1, day)
}

/** The start of a calendar day (given as a local-midnight `Date`) in the zone, as an instant. */
export function localDayToInstant(day: Date, timeZone: string): Date {
  return zonedInstant(
    { year: day.getFullYear(), month: day.getMonth() + 1, day: day.getDate() },
    timeZone,
  )
}

const pad = (n: number, width = 2) => String(Math.abs(n)).padStart(width, '0')

/** `+08:00`, `-03:30`, `+05:45`. */
export function formatOffset(offsetMs: number) {
  const minutes = Math.round(offsetMs / 60_000)
  const sign = minutes < 0 ? '-' : '+'
  return `${sign}${pad(Math.floor(Math.abs(minutes) / 60))}:${pad(Math.abs(minutes) % 60)}`
}

/**
 * RFC 3339 / ISO 8601 with the zone's offset: `2026-03-08T14:30:00-04:00`. Without a zone, the
 * browser's local zone.
 */
export function formatZonedISO(date: Date, timeZone?: string): string {
  const w = wallFields(date, timeZone)
  return (
    `${pad(w.year, 4)}-${pad(w.month)}-${pad(w.day)}T${pad(w.hours)}:${pad(w.minutes)}:${pad(w.seconds)}` +
    formatOffset(zoneOffsetMs(date, timeZone))
  )
}

const validDay = (y: number, m: number, d: number) => {
  const t = new Date(utc(y, m, d))
  return t.getUTCMonth() === m - 1 && t.getUTCDate() === d
}

/**
 * `YYYY-MM-DDTHH:mm:ss` with a zone designator (`Z`, `+08:00`, `-0330`, `+05`): an exact
 * instant. Anything else, including strings without an offset, is null.
 */
export function parseInstantString(value: string | null | undefined): Date | null {
  const m =
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}(?::?\d{2})?)$/i.exec(
      value ?? '',
    )
  if (!m) return null
  const [y, mo, d, h, mi] = [m[1], m[2], m[3], m[4], m[5]].map(Number)
  const s = m[6] === undefined ? 0 : Number(m[6])
  if (!validDay(y, mo, d) || h > 23 || mi > 59 || s > 59) return null
  let offset = 0
  if (m[7].toUpperCase() !== 'Z') {
    const digits = m[7].slice(1).replace(':', '')
    const oh = Number(digits.slice(0, 2))
    const om = Number(digits.slice(2) || 0)
    if (oh > 23 || om > 59) return null
    offset = (oh * 60 + om) * 60_000 * (m[7][0] === '-' ? -1 : 1)
  }
  return new Date(utc(y, mo, d, h, mi, s) - offset)
}

/** `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm[:ss]` as wall-clock fields (no zone involved); else null. */
export function parseWallFields(value: string | null | undefined): WallFields | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(value ?? '')
  if (!m) return null
  const [year, month, day] = [m[1], m[2], m[3]].map(Number)
  const hours = m[4] === undefined ? 0 : Number(m[4])
  const minutes = m[5] === undefined ? 0 : Number(m[5])
  const seconds = m[6] === undefined ? 0 : Number(m[6])
  if (!validDay(year, month, day) || hours > 23 || minutes > 59 || seconds > 59) return null
  return { year, month, day, hours, minutes, seconds }
}
