// The server-safe part of the library: no hooks, context or browser access, and none of these
// modules carries "use client", so a React Server Component can call them directly:
//
//   import { accentStyle, buttonVariants, sortRows } from 'liquid-glass-elements/utils'
//
// The main entry re-exports all of them too (the same modules), so `import { sortRows } from
// 'liquid-glass-elements'` works in a Server Component as well.
export { cn } from './lib/cn'
export {
  ACCENT_NAMES,
  ACCENT_PRESETS,
  ON_ACCENT_LIGHTNESS_CUT,
  accentStyle,
  isAccentPreset,
  onAccent,
} from './theme/accent'
export type { AccentColor, AccentOptions, AccentPreset } from './theme/accent'
export {
  GLASS_MODES,
  detectGlassMode,
  readGlassEnvironment,
  resolveGlassMode,
} from './vendor/liqui/mode'
export type { GlassEnvironment, GlassMode, ResolvedGlassMode } from './vendor/liqui/mode'
export { buttonVariants } from './components/Button/variants'
export { badgeVariants } from './components/Badge/variants'
export { initialsOf } from './components/Avatar/initials'
export { calendarLabels } from './components/DatePicker/labels'
export type { CalendarLabels } from './components/DatePicker/labels'
export {
  parseISODate,
  parseISODateTime,
  toDate,
  toISODate,
  toISODateTime,
  weekStartFor,
} from './components/DatePicker/date'
export { formatTime, hourCycleFor, parseTime, toISOTime } from './components/TimePicker/time'
export type { TimeOfDay } from './components/TimePicker/time'
export type { DateInput, DateRange, DateRangeInput } from './components/DatePicker/date'
export { paginationRange } from './components/Pagination/range'
export { sortRows } from './components/Table/sort'
export { nextSelection, selectAllState, toggleAllSelection } from './components/Table/selection'
export { toast } from './lib/toast-store'
export type { ToastOptions } from './lib/toast-store'
export { ThemeScript, getThemeScript } from './theme/script'
export type { ThemeScriptOptions, ThemeScriptProps } from './theme/script'
