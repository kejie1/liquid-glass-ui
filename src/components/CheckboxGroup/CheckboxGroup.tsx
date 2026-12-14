'use client'
import { createContext, forwardRef, useContext, type HTMLAttributes, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { useControllableState } from '../../lib/use-controllable'
import { Checkbox } from '../Checkbox'

interface GroupContextValue {
  /** 已选值数组。 */
  value: string[]
  allValues?: string[]
  /** 禁用整组（或这一项）。 */
  disabled: boolean
  setValue: (next: string[]) => void
}

const GroupContext = createContext<GroupContextValue | null>(null)

function useGroup(component: string) {
  const context = useContext(GroupContext)
  if (!context) throw new Error(`${component} must be used inside <CheckboxGroup>`)
  return context
}

export interface CheckboxGroupProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'defaultValue' | 'onChange'
> {
  /** 受控的已选值数组。 */
  value?: string[]
  /**
   * 非受控时的初始已选值。
   * @default []
   */
  defaultValue?: string[]
  /** 已选值变化时调用，参数是新的值数组。 */
  onValueChange?: (value: string[]) => void
  /** Every item value; needed by <CheckboxGroupParent> to check or clear them all. */
  allValues?: string[]
  /**
   * 禁用整组（或这一项）。
   * @default false
   */
  disabled?: boolean
  /** `CheckboxGroupItem` 列表。 */
  children?: ReactNode
}

/** Shared state for a stack of checkboxes. */
export const CheckboxGroup = forwardRef<HTMLDivElement, CheckboxGroupProps>(function CheckboxGroup(
  { className, value, defaultValue = [], onValueChange, allValues, disabled = false, ...props },
  ref,
) {
  const [current, setValue] = useControllableState(value, defaultValue, onValueChange)
  return (
    <GroupContext.Provider value={{ value: current, allValues, disabled, setValue }}>
      <div ref={ref} role="group" className={cx('lg-checkbox-group', className)} {...props} />
    </GroupContext.Provider>
  )
})

export interface CheckboxGroupItemProps {
  /** 这一项的值。 */
  value: string
  /** 这一项的文字标签。 */
  label: ReactNode
  /**
   * 禁用整组（或这一项）。
   * @default false
   */
  disabled?: boolean
}

export function CheckboxGroupItem({ value, label, disabled = false }: CheckboxGroupItemProps) {
  const group = useGroup('CheckboxGroupItem')
  const checked = group.value.includes(value)
  return (
    <Checkbox
      label={label}
      value={value}
      checked={checked}
      disabled={disabled || group.disabled}
      onCheckedChange={(next) => {
        const without = group.value.filter((item) => item !== value)
        group.setValue(next === true ? [...without, value] : without)
      }}
    />
  )
}

/**
 * The "select all" box. It goes mixed (a dash) when some items are on, rather than dimming,
 * and items after it are indented under it.
 */
export function CheckboxGroupParent({
  label,
}: {
  /** The "select all" box's label, e.g. "All notifications". */
  label: ReactNode
}) {
  const group = useGroup('CheckboxGroupParent')
  const all = group.allValues ?? []
  const count = all.filter((item) => group.value.includes(item)).length
  const state = count === 0 ? false : count === all.length ? true : 'indeterminate'
  return (
    <span className="lg-checkbox-group-parent">
      <Checkbox
        label={label}
        checked={state}
        disabled={group.disabled || all.length === 0}
        onCheckedChange={() => group.setValue(state === true ? [] : [...all])}
      />
    </span>
  )
}
