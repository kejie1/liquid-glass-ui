/** Plain time-of-day helpers: `HH:mm` strings (24-hour, like `<input type="time">`). */

export interface TimeOfDay {
  hours: number
  minutes: number
}

/** `HH:mm` (or `H:mm`, with optional `:ss`) to hours and minutes; anything else is null. */
export function parseTime(value: string | null | undefined): TimeOfDay | null {
  const m = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(value ?? '')
  if (!m) return null
  const hours = Number(m[1])
  const minutes = Number(m[2])
  return hours < 24 && minutes < 60 ? { hours, minutes } : null
}

/** Hours and minutes as `HH:mm`. */
export function toISOTime({ hours, minutes }: TimeOfDay) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(hours)}:${pad(minutes)}`
}

/** The time of day of a Date. */
export const timeOf = (d: Date): TimeOfDay => ({ hours: d.getHours(), minutes: d.getMinutes() })

/** The same calendar day at another time. */
export function withTime(d: Date, { hours, minutes }: TimeOfDay) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), hours, minutes)
}

/** 12 or 24: whether the locale writes times with AM/PM (en-US) or not (zh-CN, de-DE …). */
export function hourCycleFor(locale: string): 12 | 24 {
  try {
    const cycle = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hourCycle
    return cycle === 'h11' || cycle === 'h12' ? 12 : 24
  } catch {
    return 24
  }
}

/** Rounds minutes down to the step (1, 5, 15 …), within the hour. */
export const snapMinutes = (minutes: number, step: number) =>
  Math.floor(minutes / Math.max(1, step)) * Math.max(1, step)

/** Formats `HH:mm` for the locale and hour cycle ("9:41 AM", "09:41", "上午9:41"). */
export function formatTime(time: TimeOfDay, locale: string, hourCycle?: 12 | 24) {
  const cycle = hourCycle ?? hourCycleFor(locale)
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: cycle === 12 ? 'h12' : 'h23',
  }).format(new Date(2023, 0, 1, time.hours, time.minutes))
}
