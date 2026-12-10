const isChinese = (locale: string) => /^zh\b/i.test(locale)

export interface TimeLabels {
  hour: string
  minute: string
  /** The AM/PM column. */
  period: string
  /** Accessible name of the popover. */
  chooseTime: string
  /** Shown on the trigger when nothing is chosen. */
  placeholder: string
}

const EN: TimeLabels = {
  hour: 'Hour',
  minute: 'Minute',
  period: 'AM/PM',
  chooseTime: 'Choose time',
  placeholder: 'Select time',
}
const ZH: TimeLabels = {
  hour: '时',
  minute: '分',
  period: '上午/下午',
  chooseTime: '选择时间',
  placeholder: '选择时间',
}

export const timeLabels = (locale: string) => (isChinese(locale) ? ZH : EN)

/** The locale's names for AM and PM ("AM"/"PM", "上午"/"下午"). */
export function dayPeriods(locale: string): [string, string] {
  const name = (h: number) => {
    try {
      return (
        new Intl.DateTimeFormat(locale, { hour: 'numeric', hour12: true })
          .formatToParts(new Date(2023, 0, 1, h))
          .find((p) => p.type === 'dayPeriod')?.value ?? (h < 12 ? 'AM' : 'PM')
      )
    } catch {
      return h < 12 ? 'AM' : 'PM'
    }
  }
  return [name(9), name(15)]
}
