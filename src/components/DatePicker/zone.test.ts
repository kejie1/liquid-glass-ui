import { describe, expect, it } from 'vitest'
import { toDate } from './date'
import {
  formatOffset,
  formatZonedISO,
  isValidTimeZone,
  localTimeZone,
  parseInstantString,
  resolveTimeZone,
  startOfZonedDay,
  wallFields,
  zoneOffsetMs,
  zonedInstant,
} from './zone'

const iso = (d: Date) => d.toISOString()
const at = (timeZone: string, year: number, month: number, day: number, hours = 0, minutes = 0) =>
  iso(zonedInstant({ year, month, day, hours, minutes }, timeZone))

// None of these depend on the TZ the tests run under (they are run under several, see test:tz).
describe('time zone arithmetic', () => {
  it('reads the wall clock of an instant in a zone', () => {
    const t = new Date('2026-12-10T18:00:00Z')
    expect(wallFields(t, 'Asia/Shanghai')).toMatchObject({ month: 12, day: 11, hours: 2 })
    expect(wallFields(t, 'America/Los_Angeles')).toMatchObject({ month: 12, day: 10, hours: 10 })
    expect(wallFields(t, 'Pacific/Auckland')).toMatchObject({ day: 11, hours: 7 }) // +13
    expect(wallFields(t, 'Pacific/Kiritimati')).toMatchObject({ day: 11, hours: 8 }) // +14
    expect(wallFields(t, 'Asia/Kolkata')).toMatchObject({ day: 10, hours: 23, minutes: 30 })
    expect(wallFields(t, 'Asia/Kathmandu')).toMatchObject({ day: 10, hours: 23, minutes: 45 })
    expect(wallFields(new Date('2026-12-10T00:00:00Z'), 'UTC').hours).toBe(0) // not 24
  })

  it('knows offsets, including half and quarter hours', () => {
    const t = new Date('2026-07-01T00:00:00Z')
    expect(zoneOffsetMs(t, 'Asia/Kolkata')).toBe(5.5 * 3600_000)
    expect(zoneOffsetMs(t, 'Asia/Kathmandu')).toBe(5.75 * 3600_000)
    expect(zoneOffsetMs(t, 'America/New_York')).toBe(-4 * 3600_000)
    expect(zoneOffsetMs(new Date('2026-12-01T00:00:00Z'), 'America/New_York')).toBe(-5 * 3600_000)
    expect(formatOffset(5.75 * 3600_000)).toBe('+05:45')
    expect(formatOffset(-3.5 * 3600_000)).toBe('-03:30')
    expect(formatOffset(0)).toBe('+00:00')
  })

  it('maps wall-clock time to an instant in zones without daylight saving', () => {
    expect(at('Asia/Shanghai', 2026, 12, 10, 9, 30)).toBe('2026-12-10T01:30:00.000Z')
    expect(at('Asia/Kolkata', 2026, 12, 10, 9, 30)).toBe('2026-12-10T04:00:00.000Z')
    expect(at('Pacific/Kiritimati', 2026, 12, 10, 0, 0)).toBe('2026-12-09T10:00:00.000Z') // +14
    expect(at('Pacific/Auckland', 2026, 12, 10, 0, 0)).toBe('2026-12-09T11:00:00.000Z') // NZDT +13
  })

  it('moves a time that daylight saving skips forward by the gap (America/New_York)', () => {
    // 2026-03-08: 02:00 EST jumps to 03:00 EDT.
    expect(at('America/New_York', 2026, 3, 8, 1, 59)).toBe('2026-03-08T06:59:00.000Z')
    expect(at('America/New_York', 2026, 3, 8, 2, 0)).toBe('2026-03-08T07:00:00.000Z') // 03:00 EDT
    expect(at('America/New_York', 2026, 3, 8, 2, 30)).toBe('2026-03-08T07:30:00.000Z') // 03:30 EDT
    expect(at('America/New_York', 2026, 3, 8, 3, 0)).toBe('2026-03-08T07:00:00.000Z')
  })

  it('takes the first of a time that happens twice (America/New_York)', () => {
    // 2026-11-01: 02:00 EDT goes back to 01:00 EST, so 01:30 happens twice.
    expect(at('America/New_York', 2026, 11, 1, 0, 30)).toBe('2026-11-01T04:30:00.000Z')
    expect(at('America/New_York', 2026, 11, 1, 1, 30)).toBe('2026-11-01T05:30:00.000Z') // EDT
    expect(at('America/New_York', 2026, 11, 1, 2, 30)).toBe('2026-11-01T07:30:00.000Z') // EST
  })

  it('handles the European transitions (Europe/London)', () => {
    // 2026-03-29: 01:00 GMT jumps to 02:00 BST.
    expect(at('Europe/London', 2026, 3, 29, 0, 59)).toBe('2026-03-29T00:59:00.000Z')
    expect(at('Europe/London', 2026, 3, 29, 1, 30)).toBe('2026-03-29T01:30:00.000Z') // 02:30 BST
    expect(at('Europe/London', 2026, 3, 29, 2, 30)).toBe('2026-03-29T01:30:00.000Z')
    // 2026-10-25: 02:00 BST goes back to 01:00 GMT; 01:30 is first the BST one.
    expect(at('Europe/London', 2026, 10, 25, 1, 30)).toBe('2026-10-25T00:30:00.000Z')
    expect(at('Europe/London', 2026, 10, 25, 2, 30)).toBe('2026-10-25T02:30:00.000Z')
  })

  it('finds the start of a day, also across a transition', () => {
    expect(iso(startOfZonedDay(new Date('2026-12-10T18:00:00Z'), 'Asia/Shanghai'))).toBe(
      '2026-12-10T16:00:00.000Z',
    )
    // The day of the spring-forward is 23 hours long.
    const start = startOfZonedDay(new Date('2026-03-08T12:00:00Z'), 'America/New_York')
    const next = startOfZonedDay(new Date('2026-03-09T12:00:00Z'), 'America/New_York')
    expect(iso(start)).toBe('2026-03-08T05:00:00.000Z')
    expect((next.getTime() - start.getTime()) / 3600_000).toBe(23)
  })

  it('round-trips every half hour of 2026 in several zones', () => {
    const zones = [
      'America/New_York',
      'Europe/London',
      'Pacific/Auckland',
      'Pacific/Kiritimati',
      'Asia/Kolkata',
      'Australia/Lord_Howe', // 30-minute daylight saving
    ]
    const start = Date.UTC(2026, 0, 1)
    for (const zone of zones) {
      for (let t = start; t < start + 365 * 86_400_000; t += 30 * 60_000) {
        const instant = new Date(t)
        const back = zonedInstant(wallFields(instant, zone), zone)
        // Same instant, or (the repeated hour) the first of the two.
        if (back.getTime() !== t) {
          expect(back.getTime(), `${zone} ${iso(instant)}`).toBeLessThan(t)
          expect(t - back.getTime()).toBeLessThanOrEqual(3600_000)
          expect(wallFields(back, zone)).toEqual(wallFields(instant, zone))
        }
      }
    }
  })

  it('writes and reads ISO strings with an offset', () => {
    const t = new Date('2026-12-10T04:00:00Z')
    expect(formatZonedISO(t, 'Asia/Kolkata')).toBe('2026-12-10T09:30:00+05:30')
    expect(formatZonedISO(t, 'America/Los_Angeles')).toBe('2026-12-09T20:00:00-08:00')
    expect(parseInstantString('2026-12-10T09:30:00+05:30')?.toISOString()).toBe(t.toISOString())
    expect(parseInstantString('2026-12-10T04:00Z')?.toISOString()).toBe(t.toISOString())
    expect(parseInstantString('2026-12-10T09:30:00+0530')?.toISOString()).toBe(t.toISOString())
    expect(parseInstantString('2026-12-10T09:30:00')).toBeNull()
    expect(parseInstantString('2026-02-30T09:30:00Z')).toBeNull()
  })

  it('reads strings as wall-clock time in the zone, unless they carry an offset', () => {
    expect(toDate('2026-12-10', 'Pacific/Kiritimati')?.toISOString()).toBe(
      '2026-12-09T10:00:00.000Z',
    )
    expect(toDate('2026-12-10T09:30', 'Asia/Kolkata')?.toISOString()).toBe(
      '2026-12-10T04:00:00.000Z',
    )
    expect(toDate('2026-12-10T09:30:00+08:00', 'Asia/Kolkata')?.toISOString()).toBe(
      '2026-12-10T01:30:00.000Z',
    )
    const d = new Date('2026-12-10T00:00:00Z')
    expect(toDate(d, 'Asia/Kolkata')).toBe(d)
    expect(toDate('nope', 'Asia/Kolkata')).toBeNull()
  })

  it('validates zone names', () => {
    expect(isValidTimeZone('Asia/Shanghai')).toBe(true)
    expect(isValidTimeZone('UTC')).toBe(true)
    expect(isValidTimeZone('Mars/Olympus')).toBe(false)
    expect(resolveTimeZone('')).toBeUndefined()
    expect(resolveTimeZone('Asia/Shanghai')).toBe('Asia/Shanghai')
  })

  it("agrees with the engine's own local-time rules for the process zone", () => {
    // `new Date(y, m, d, h, min)` resolves gaps and repeats the same way (run under several TZ).
    const zone = localTimeZone()!
    for (let month = 1; month <= 12; month++)
      for (let day = 1; day <= 28; day++)
        for (let hours = 0; hours < 24; hours++)
          for (const minutes of [0, 30]) {
            const want = new Date(2026, month - 1, day, hours, minutes)
            const got = zonedInstant({ year: 2026, month, day, hours, minutes }, zone)
            expect(got.getTime(), `${zone} 2026-${month}-${day} ${hours}:${minutes}`).toBe(
              want.getTime(),
            )
          }
  })
})
