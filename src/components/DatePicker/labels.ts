import { isChinese } from './date'

export interface CalendarLabels {
  previousMonth: string
  nextMonth: string
  /** Appended to today's accessible name. */
  today: string
  /** The month title button that opens the month and year wheels. */
  chooseMonthYear: string
  month: string
  year: string
  /** The time row of a DatePicker with `withTime`. */
  time: string
}

const LABELS_EN: CalendarLabels = {
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  today: 'Today',
  chooseMonthYear: 'Choose month and year',
  month: 'Month',
  year: 'Year',
  time: 'Time',
}
const LABELS_ZH: CalendarLabels = {
  previousMonth: '上个月',
  nextMonth: '下个月',
  today: '今天',
  chooseMonthYear: '选择年月',
  month: '月',
  year: '年',
  time: '时间',
}

export const calendarLabels = (locale: string) => (isChinese(locale) ? LABELS_ZH : LABELS_EN)
