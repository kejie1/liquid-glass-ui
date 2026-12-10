import { isChinese } from './date'

export interface CalendarLabels {
  previousMonth: string
  nextMonth: string
  /** Appended to today's accessible name. */
  today: string
}

const LABELS_EN: CalendarLabels = {
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  today: 'Today',
}
const LABELS_ZH: CalendarLabels = { previousMonth: '上个月', nextMonth: '下个月', today: '今天' }

export const calendarLabels = (locale: string) => (isChinese(locale) ? LABELS_ZH : LABELS_EN)
