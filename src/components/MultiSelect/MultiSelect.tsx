'use client'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import {
  forwardRef,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { cx } from '../../lib/cx'
import { useField, useFieldControlProps } from '../../lib/field'
import { mergeRefs } from '../../lib/merge-refs'
import { useControllableState } from '../../lib/use-controllable'
import { GlassSurface } from '../GlassSurface'
import { usePortalContainer } from '../../theme'

export interface MultiSelectOption {
  /** 这一项的值。 */
  value: string
  label: string
  /** 禁用整个控件（或这一项）。 */
  disabled?: boolean
}

export interface MultiSelectGroup {
  label: string
  options: MultiSelectOption[]
}

export type MultiSelectItem = MultiSelectOption | MultiSelectGroup

const isGroup = (item: MultiSelectItem): item is MultiSelectGroup => 'options' in item

export interface MultiSelectProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'defaultValue' | 'onChange' | 'children' | 'placeholder'
> {
  /** Options, optionally grouped under a label. */
  options: MultiSelectItem[]
  /** The selected values (controlled). */
  value?: string[]
  /** The initially selected values (uncontrolled). */
  defaultValue?: string[]
  /** Called with the new array of selected values. */
  onValueChange?: (value: string[]) => void
  /**
   * Placeholder shown while nothing is selected.
   * @default 'Select…'
   */
  placeholder?: ReactNode
  /** Chips shown before the rest collapse into "+N". Default 2. */
  maxDisplay?: number
  /**
   * Let the field grow to as many lines as the chips need, instead of "+N".
   * @default false
   */
  wrap?: boolean
  /** The most items that can be selected; the others are disabled once it is reached. */
  max?: number
  /**
   * Add a filter field at the top of the menu.
   * @default false
   */
  searchable?: boolean
  /**
   * Add a "select all" row with a mixed state. Not shown while filtering.
   * @default false
   */
  selectAll?: boolean
  /** Show the clear-all button when something is selected. Default true. */
  clearable?: boolean
  /** Disables the whole control. */
  disabled?: boolean
  /** Marks the field invalid: sets `aria-invalid` and draws the red outline. */
  invalid?: boolean
  /** Required, for form validation. */
  required?: boolean
  /** Submitted once per selected value, as hidden inputs. */
  name?: string
  /** Whether the menu is open (controlled). Pair with `onOpenChange`. */
  open?: boolean
  /**
   * Whether the menu starts open (uncontrolled).
   * @default false
   */
  defaultOpen?: boolean
  /** Called with the new open state when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** Custom match; defaults to a case-insensitive "contains" on the label. */
  filter?: (option: MultiSelectOption, query: string) => boolean
  /**
   * Placeholder of the filter field.
   * @default 'Search'
   */
  searchPlaceholder?: string
  /**
   * Shown when nothing matches the filter.
   * @default 'No results'
   */
  emptyText?: ReactNode
  /**
   * Text of the "select all" row.
   * @default 'Select all'
   */
  selectAllLabel?: string
  /**
   * Text and accessible name of the clear-all button.
   * @default 'Clear all'
   */
  clearLabel?: string
  /**
   * Accessible name of the remove button on each chip; gets the item's label.
   * @default (label) => `Remove ${label}`
   */
  removeLabel?: (label: string) => string
}

const contains = (option: MultiSelectOption, query: string) =>
  option.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())

interface Section {
  label?: string
  options: MultiSelectOption[]
}

function sectionsOf(items: MultiSelectItem[]): Section[] {
  const out: Section[] = []
  for (const item of items) {
    if (isGroup(item)) out.push({ label: item.label, options: item.options })
    else if (out.length && out[out.length - 1].label === undefined)
      out[out.length - 1].options.push(item)
    else out.push({ options: [item] })
  }
  return out
}

type Row = { kind: 'all' } | { kind: 'option'; option: MultiSelectOption }

function CheckGlyph({ mixed = false }: { mixed?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d={mixed ? 'M4 8h8' : 'M3.5 8.2 6.4 11l6.1-6.2'}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * A select that holds several values. Radix Select is single-value, so this is its own
 * component, but it wears Select's trigger and menu (same glass, 38px check column, concentric
 * corners). The trigger shows the selection as chips, the menu stays open while you toggle,
 * and the value is a `string[]`.
 *
 * Keyboard: Down/Up open and move, Space/Enter toggle, Esc closes, Backspace removes the last
 * chip, Left/Right walk the chips and Backspace/Delete removes the one you are on.
 */
export const MultiSelect = forwardRef<HTMLDivElement, MultiSelectProps>(function MultiSelect(
  {
    options,
    value,
    defaultValue,
    onValueChange,
    placeholder = 'Select…',
    maxDisplay = 2,
    wrap = false,
    max,
    searchable = false,
    selectAll = false,
    clearable = true,
    disabled: disabledProp,
    invalid: invalidProp,
    required: requiredProp,
    name: nameProp,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    filter = contains,
    searchPlaceholder = 'Search',
    emptyText = 'No results',
    selectAllLabel = 'Select all',
    clearLabel = 'Clear all',
    removeLabel = (label) => `Remove ${label}`,
    className,
    style,
    onKeyDown,
    onBlur,
    ...rest
  },
  ref,
) {
  const field = useField()
  const { props: controlProps, invalid } = useFieldControlProps(
    { id: rest.id, name: nameProp, required: requiredProp, disabled: disabledProp },
    invalidProp,
  )
  const disabled = Boolean(controlProps.disabled)
  const [selected, setSelected] = useControllableState<string[]>(
    value,
    defaultValue ?? [],
    onValueChange,
  )
  const [open, setOpenState] = useControllableState<boolean>(openProp, defaultOpen, onOpenChange)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [chipFocus, setChipFocus] = useState<number | null>(null)

  const base = useId()
  const listId = `${base}-list`
  const fieldRef = useRef<HTMLDivElement>(null)
  const anchorRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const sections = sectionsOf(options)
  const flat = sections.flatMap((section) => section.options)
  const selectedSet = new Set(selected)
  const labelOf = (key: string) => flat.find((option) => option.value === key)?.label ?? key
  const optionOf = (key: string) => flat.find((option) => option.value === key)
  const atMax = max !== undefined && selected.length >= max
  const unavailable = (option: MultiSelectOption) =>
    Boolean(option.disabled) || (atMax && !selectedSet.has(option.value))

  const enabled = flat.filter((option) => !option.disabled)
  const allSelected = enabled.length > 0 && enabled.every((o) => selectedSet.has(o.value))
  const someSelected = enabled.some((o) => selectedSet.has(o.value))
  const selectAllFits = max === undefined || enabled.length <= max

  const rowsFor = (q: string) => {
    const filtering = q.trim() !== ''
    const visibleSections = (
      filtering
        ? sections.map((section) => ({
            ...section,
            options: section.options.filter((option) => filter(option, q)),
          }))
        : sections
    ).filter((section) => section.options.length > 0)
    const showAll = selectAll && selectAllFits && !filtering && enabled.length > 0
    const rows: Row[] = [
      ...(showAll ? [{ kind: 'all' } as Row] : []),
      ...visibleSections.flatMap((section) =>
        section.options
          .filter((option) => !unavailable(option))
          .map((option) => ({ kind: 'option', option }) as Row),
      ),
    ]
    return { rows, visibleSections, showAll }
  }
  const { rows, visibleSections, showAll } = rowsFor(query)
  const activeIndex = Math.min(active, Math.max(0, rows.length - 1))
  const activeRow = rows[activeIndex] as Row | undefined

  const rowId = (row: Row) =>
    row.kind === 'all' ? `${base}-all` : `${base}-o-${flat.indexOf(row.option)}`
  const chipId = (index: number) => `${base}-c-${index}`

  const shownCount = wrap ? selected.length : Math.min(selected.length, Math.max(0, maxDisplay))
  const shown = selected.slice(0, shownCount)
  const hidden = selected.slice(shownCount)
  const focusedChip = chipFocus !== null && chipFocus < shownCount ? chipFocus : null
  const removable = (key: string) => !optionOf(key)?.disabled

  const change = (next: string[]) => setSelected(next)
  const remove = (key: string) => change(selected.filter((v) => v !== key))
  const toggle = (option: MultiSelectOption) => {
    if (option.disabled) return
    if (selectedSet.has(option.value)) remove(option.value)
    else if (max === undefined || selected.length < max) change([...selected, option.value])
  }
  const toggleAll = () => {
    const keys = new Set(enabled.map((option) => option.value))
    if (allSelected) change(selected.filter((v) => !keys.has(v)))
    else change([...selected, ...enabled.map((o) => o.value).filter((v) => !selectedSet.has(v))])
  }
  const activate = (row: Row | undefined) => {
    if (!row) return
    if (row.kind === 'all') toggleAll()
    else toggle(row.option)
  }

  const reveal = (index: number) => {
    setActive(index)
    const row = rows[index]
    if (row) document.getElementById(rowId(row))?.scrollIntoView?.({ block: 'nearest' })
  }

  const setOpen = (next: boolean) => {
    if (next === open) return
    if (next) {
      const start = rowsFor('').rows.findIndex(
        (row) => row.kind === 'option' && selectedSet.has(row.option.value),
      )
      setActive(Math.max(0, start))
    }
    setQuery('')
    setChipFocus(null)
    setOpenState(next)
  }

  const handleKey = (event: KeyboardEvent<HTMLElement>, fromSearch: boolean) => {
    if (disabled) return
    const typing = fromSearch && query !== ''
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault()
        setChipFocus(null)
        if (!open) return setOpen(true)
        if (rows.length === 0) return
        const step = event.key === 'ArrowDown' ? 1 : -1
        return reveal((activeIndex + step + rows.length) % rows.length)
      }
      case 'Home':
      case 'End':
        if (open && !fromSearch && rows.length) {
          event.preventDefault()
          reveal(event.key === 'Home' ? 0 : rows.length - 1)
        }
        return
      case 'Enter':
        event.preventDefault()
        if (!open) return setOpen(true)
        return activate(activeRow)
      case ' ':
        if (fromSearch) return
        event.preventDefault()
        if (!open) return setOpen(true)
        return activate(activeRow)
      case 'Escape':
        if (open) {
          event.preventDefault()
          setOpen(false)
        }
        return
      case 'Tab':
        if (fromSearch && open) {
          event.preventDefault()
          setOpen(false)
          fieldRef.current?.focus()
        }
        return
      case 'Backspace':
      case 'Delete': {
        if (typing) return
        if (focusedChip !== null) {
          const key = selected[focusedChip]
          if (removable(key)) {
            event.preventDefault()
            remove(key)
          }
          setChipFocus(null)
          return
        }
        if (event.key === 'Delete') return
        const last = [...selected].reverse().find(removable)
        if (last !== undefined) {
          event.preventDefault()
          remove(last)
        }
        return
      }
      case 'ArrowLeft':
        if (typing || shownCount === 0) return
        event.preventDefault()
        return setChipFocus(focusedChip === null ? shownCount - 1 : Math.max(0, focusedChip - 1))
      case 'ArrowRight':
        if (typing || focusedChip === null) return
        event.preventDefault()
        return setChipFocus(focusedChip + 1 >= shownCount ? null : focusedChip + 1)
    }
  }

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (disabled) return
    if ((event.target as HTMLElement).closest('button')) return
    fieldRef.current?.focus()
    setOpen(!open)
  }

  const clearAll = () => change(selected.filter((key) => !removable(key)))
  const labelledBy =
    rest['aria-labelledby'] ?? (rest['aria-label'] || !field ? undefined : field.labelId)
  const activeId =
    focusedChip !== null
      ? chipId(focusedChip)
      : open && !searchable && activeRow
        ? rowId(activeRow)
        : undefined
  const canClear = clearable && !disabled && selected.some(removable)

  const renderOption = (option: MultiSelectOption) => {
    const isSelected = selectedSet.has(option.value)
    const row: Row = { kind: 'option', option }
    const isActive = activeRow?.kind === 'option' && activeRow.option === option
    const off = unavailable(option)
    return (
      <div
        key={option.value}
        id={rowId(row)}
        role="option"
        aria-selected={isSelected}
        aria-disabled={off || undefined}
        data-highlighted={isActive ? '' : undefined}
        data-disabled={off ? '' : undefined}
        className="lg-select-item lg-ms-item"
        onPointerMove={() => {
          const index = rows.findIndex((r) => r.kind === 'option' && r.option === option)
          if (index >= 0 && index !== activeIndex) setActive(index)
        }}
        onClick={() => !off && toggle(option)}
      >
        {isSelected ? (
          <span className="lg-select-check">
            <CheckGlyph />
          </span>
        ) : null}
        <span className="lg-ms-item-label">{option.label}</span>
      </div>
    )
  }

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Anchor asChild>
        <GlassSurface
          as="div"
          ref={anchorRef}
          radius={wrap ? 'field' : 'pill'}
          material="regular"
          elevation="raised"
          specular="edge"
          interactive
          className={cx('lg-select-trigger lg-multiselect', className)}
          style={style}
          data-open={open ? '' : undefined}
          data-wrap={wrap ? '' : undefined}
          data-invalid={invalid ? 'true' : undefined}
          data-disabled={disabled ? '' : undefined}
          onClick={handleClick}
        >
          <div
            {...rest}
            ref={mergeRefs(ref, fieldRef)}
            id={controlProps.id}
            role="combobox"
            tabIndex={disabled ? -1 : 0}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-activedescendant={activeId}
            aria-labelledby={labelledBy}
            aria-required={controlProps.required || undefined}
            aria-invalid={invalid || undefined}
            aria-disabled={disabled || undefined}
            aria-describedby={
              [
                rest['aria-describedby'],
                field?.descriptionId,
                field?.invalid ? field.errorId : undefined,
              ]
                .filter(Boolean)
                .join(' ') || undefined
            }
            className="lg-ms-field"
            onKeyDown={(event) => {
              onKeyDown?.(event)
              if (!event.defaultPrevented) handleKey(event, false)
            }}
            onBlur={(event) => {
              onBlur?.(event)
              setChipFocus(null)
            }}
          >
            {selected.length === 0 ? (
              <span className="lg-ms-placeholder">{placeholder}</span>
            ) : (
              <>
                {shown.map((key, index) => {
                  const label = labelOf(key)
                  return (
                    <span
                      key={key}
                      id={chipId(index)}
                      className="lg-ms-chip"
                      data-focused={focusedChip === index ? '' : undefined}
                    >
                      <span className="lg-ms-chip-label">{label}</span>
                      {removable(key) && !disabled ? (
                        <button
                          type="button"
                          tabIndex={-1}
                          className="lg-ms-chip-x"
                          aria-label={removeLabel(label)}
                          onPointerDown={(event) => event.preventDefault()}
                          onClick={() => remove(key)}
                        >
                          <svg viewBox="0 0 10 10" aria-hidden="true">
                            <path
                              d="M2.2 2.2l5.6 5.6M7.8 2.2 2.2 7.8"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                            />
                          </svg>
                        </button>
                      ) : null}
                    </span>
                  )
                })}
                {hidden.length > 0 ? (
                  <span className="lg-ms-chip lg-ms-more" title={hidden.map(labelOf).join(', ')}>
                    +{hidden.length}
                  </span>
                ) : null}
              </>
            )}
          </div>
          {canClear ? (
            <button
              type="button"
              className="lg-ms-clear"
              aria-label={clearLabel}
              onPointerDown={(event) => event.preventDefault()}
              onClick={clearAll}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="8" cy="8" r="7" className="lg-ms-clear-disc" />
                <path
                  d="M5.6 5.6l4.8 4.8M10.4 5.6 5.6 10.4"
                  fill="none"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  className="lg-ms-clear-x"
                />
              </svg>
            </button>
          ) : null}
          <span className="lg-select-icon" aria-hidden>
            <svg viewBox="0 0 16 16">
              <path
                d="M4 6.2 8 10l4-3.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          {controlProps.name && !disabled
            ? selected.map((key) => (
                <input key={key} type="hidden" name={controlProps.name} value={key} />
              ))
            : null}
        </GlassSurface>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal container={usePortalContainer()}>
        <PopoverPrimitive.Content
          role="presentation"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className="lg-menu-popup lg-combobox-popup lg-ms-popup"
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            searchRef.current?.focus()
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            fieldRef.current?.focus()
          }}
          onInteractOutside={(event) => {
            if (anchorRef.current?.contains(event.target as Node)) event.preventDefault()
          }}
        >
          <GlassSurface
            radius="menu"
            elevation="float"
            material="regular"
            specular="edge"
            className="lg-menu lg-combobox-panel lg-ms-panel"
          >
            {searchable ? (
              <div className="lg-ms-search">
                <svg viewBox="0 0 16 16" aria-hidden="true" className="lg-ms-search-icon">
                  <circle
                    cx="7"
                    cy="7"
                    r="4.6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="m10.6 10.6 3 3"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
                <input
                  ref={searchRef}
                  type="text"
                  role="searchbox"
                  autoComplete="off"
                  spellCheck={false}
                  className="lg-ms-search-input"
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  aria-controls={listId}
                  aria-activedescendant={activeRow ? rowId(activeRow) : undefined}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value)
                    setActive(0)
                  }}
                  onKeyDown={(event) => handleKey(event, true)}
                />
              </div>
            ) : null}
            <div
              role="listbox"
              id={listId}
              aria-multiselectable="true"
              aria-label={rest['aria-label']}
              aria-labelledby={labelledBy}
              className="lg-combobox-list lg-ms-list"
              onPointerDown={(event) => event.preventDefault()}
            >
              {showAll ? (
                <>
                  <div
                    id={`${base}-all`}
                    role="option"
                    aria-selected={allSelected}
                    aria-checked={allSelected ? true : someSelected ? 'mixed' : false}
                    data-highlighted={activeRow?.kind === 'all' ? '' : undefined}
                    className="lg-select-item lg-ms-item lg-ms-all"
                    onPointerMove={() => activeIndex !== 0 && setActive(0)}
                    onClick={toggleAll}
                  >
                    {someSelected ? (
                      <span className="lg-select-check">
                        <CheckGlyph mixed={!allSelected} />
                      </span>
                    ) : null}
                    <span className="lg-ms-item-label">{selectAllLabel}</span>
                  </div>
                  <div className="lg-ms-rule" aria-hidden="true" />
                </>
              ) : null}
              {visibleSections.map((section, index) =>
                section.label ? (
                  <div
                    key={`${section.label}-${index}`}
                    role="group"
                    aria-label={section.label}
                    className="lg-ms-group"
                  >
                    <div className="lg-ms-group-label" aria-hidden="true">
                      {section.label}
                    </div>
                    {section.options.map(renderOption)}
                  </div>
                ) : (
                  <div key={`plain-${index}`} role="presentation">
                    {section.options.map(renderOption)}
                  </div>
                ),
              )}
              {visibleSections.length === 0 ? (
                <div className="lg-combobox-empty">{emptyText}</div>
              ) : null}
            </div>
          </GlassSurface>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
})

/** Alias that reads naturally next to `Select`. */
export const SelectMultiple = MultiSelect
