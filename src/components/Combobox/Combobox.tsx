'use client'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import {
  forwardRef,
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { cx } from '../../lib/cx'
import { useFieldControlProps } from '../../lib/field'
import { mergeRefs } from '../../lib/merge-refs'
import { useControllableState } from '../../lib/use-controllable'
import { GlassSurface } from '../GlassSurface'
import { usePortalContainer } from '../../theme'

export interface ComboboxOption {
  /** 选项的值，选中时作为 `value` 返回。 */
  value: string
  label: string
  /** Secondary line under the label. */
  description?: string
  disabled?: boolean
}

type InputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'size' | 'children'
>

interface CoreProps extends InputProps {
  /** The suggestions: an array of `{ value, label, disabled? }`. */
  options: ComboboxOption[]
  /** Text shown when nothing matches. */
  emptyText?: ReactNode
  /** Marks the field invalid: sets `aria-invalid` and draws the red outline. */
  invalid?: boolean
  /** Custom match; defaults to a case-insensitive "contains" on the label. */
  filter?: (option: ComboboxOption, query: string) => boolean
  /** Accessible name of the button that opens the list (defaults by locale). */
  openLabel?: string
}

export interface ComboboxProps extends CoreProps {
  /** The selected value (controlled; `null` for none). */
  value?: string | null
  /**
   * The initially selected value (uncontrolled).
   * @default null
   */
  defaultValue?: string | null
  /** Called when the selection changes; `null` when it is cleared. */
  onValueChange?: (value: string | null) => void
}

export interface AutocompleteProps extends CoreProps {
  /** The typed text (controlled). */
  value?: string
  /**
   * The initial text (uncontrolled).
   * @default ''
   */
  defaultValue?: string
  /** Called with the new text as it is typed. */
  onValueChange?: (value: string) => void
}

const contains = (option: ComboboxOption, query: string) =>
  option.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())

function CheckGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3.5 8.2 6.4 11l6.1-6.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

interface ComboCoreProps extends CoreProps {
  mode: 'select' | 'autocomplete'
  /** Selected option value (select mode). */
  selected: string | null
  /** Text in the field. */
  text: string
  onText: (text: string) => void
  onPick: (option: ComboboxOption) => void
  onBlurReset: () => void
}

const ComboCore = forwardRef<HTMLInputElement, ComboCoreProps>(function ComboCore(
  {
    mode,
    options,
    emptyText = 'No results',
    invalid: invalidProp,
    filter = contains,
    openLabel = 'Show suggestions',
    selected,
    text,
    onText,
    onPick,
    onBlurReset,
    className,
    style,
    placeholder,
    onKeyDown,
    onBlur,
    ...rest
  },
  ref,
) {
  const { props, invalid } = useFieldControlProps(rest, invalidProp)
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const anchorRef = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState<string | null>(null)
  const [active, setActive] = useState(0)

  const visible = query === null ? options : options.filter((option) => filter(option, query))
  const enabled = visible.filter((option) => !option.disabled)
  const activeOption = enabled[Math.min(active, enabled.length - 1)]
  const optionId = (value: string) => `${listId}-${value.replace(/\s+/g, '-')}`
  const disabled = props.disabled
  const showPopup = open && (visible.length > 0 || query !== null)

  const reveal = (index: number) => {
    setActive(index)
    const option = enabled[index]
    if (option)
      document.getElementById(optionId(option.value))?.scrollIntoView({ block: 'nearest' })
  }
  const pick = (option: ComboboxOption) => {
    onPick(option)
    setQuery(null)
    setOpen(false)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        setOpen(true)
        setActive(
          Math.max(
            0,
            enabled.findIndex((option) => option.value === selected),
          ),
        )
        return
      }
      const step = event.key === 'ArrowDown' ? 1 : -1
      reveal((active + step + enabled.length) % Math.max(1, enabled.length))
    } else if (event.key === 'Enter' && open && activeOption) {
      event.preventDefault()
      pick(activeOption)
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
    }
  }

  return (
    <PopoverPrimitive.Root open={showPopup} onOpenChange={setOpen}>
      <PopoverPrimitive.Anchor asChild>
        <GlassSurface
          ref={anchorRef}
          radius="pill"
          material="regular"
          elevation="raised"
          specular="edge"
          className={cx('lg-field lg-combobox', className)}
          style={style}
          data-invalid={invalid ? 'true' : undefined}
          data-disabled={disabled ? '' : undefined}
        >
          <input
            ref={mergeRefs(ref, inputRef)}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={showPopup}
            aria-controls={listId}
            aria-activedescendant={
              showPopup && activeOption ? optionId(activeOption.value) : undefined
            }
            aria-invalid={invalid || undefined}
            className="lg-field-control lg-combobox-input"
            placeholder={placeholder}
            value={text}
            onChange={(event) => {
              onText(event.target.value)
              setQuery(event.target.value)
              setActive(0)
              setOpen(true)
            }}
            onKeyDown={handleKeyDown}
            onBlur={(event) => {
              onBlur?.(event)
              setQuery(null)
              setOpen(false)
              onBlurReset()
            }}
            {...props}
          />
          <button
            type="button"
            tabIndex={-1}
            className="lg-combobox-toggle"
            aria-label={openLabel}
            disabled={disabled}
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => {
              setQuery(null)
              setActive(
                Math.max(
                  0,
                  enabled.findIndex((option) => option.value === selected),
                ),
              )
              setOpen((value) => !value)
              inputRef.current?.focus()
            }}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M4 6.2 8 10l4-3.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </GlassSurface>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal container={usePortalContainer()}>
        <PopoverPrimitive.Content
          role="presentation"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className="lg-menu-popup lg-combobox-popup"
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            if (anchorRef.current?.contains(event.target as Node)) event.preventDefault()
          }}
        >
          <GlassSurface
            radius="menu"
            elevation="float"
            material="regular"
            specular="edge"
            className="lg-menu lg-combobox-panel"
          >
            <div
              // An empty listbox is invalid ARIA (it requires options): while nothing matches it
              // is the status message instead.
              role={visible.length === 0 ? 'status' : 'listbox'}
              id={listId}
              className="lg-combobox-list"
              data-mode={mode}
              onPointerDown={(event) => event.preventDefault()}
            >
              {visible.map((option) => {
                const isActive = option === activeOption
                const isSelected = mode === 'select' && option.value === selected
                return (
                  <div
                    key={option.value}
                    id={optionId(option.value)}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    data-highlighted={isActive ? '' : undefined}
                    data-disabled={option.disabled ? '' : undefined}
                    className="lg-select-item lg-combobox-item"
                    onPointerMove={() => {
                      const index = enabled.indexOf(option)
                      if (index >= 0 && index !== active) setActive(index)
                    }}
                    onClick={() => !option.disabled && pick(option)}
                  >
                    {isSelected ? (
                      <span className="lg-select-check">
                        <CheckGlyph />
                      </span>
                    ) : null}
                    <span className="lg-combobox-text">
                      <span className="lg-combobox-label">{option.label}</span>
                      {option.description ? (
                        <span className="lg-combobox-description">{option.description}</span>
                      ) : null}
                    </span>
                  </div>
                )
              })}
              {visible.length === 0 ? <div className="lg-combobox-empty">{emptyText}</div> : null}
            </div>
          </GlassSurface>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
})

/**
 * A glass field with a filtering popup; the value is one of the options. Typing filters, the
 * arrow keys move, Enter picks, and leaving the field restores the chosen label.
 */
export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  { value, defaultValue = null, onValueChange, options, ...props },
  ref,
) {
  const [selected, setSelected] = useControllableState(value, defaultValue, onValueChange)
  const labelOf = (key: string | null) =>
    options.find((option) => option.value === key)?.label ?? ''
  const [text, setText] = useState<string | null>(null)
  return (
    <ComboCore
      ref={ref}
      mode="select"
      options={options}
      selected={selected}
      text={text ?? labelOf(selected)}
      onText={setText}
      onPick={(option) => {
        setText(null)
        setSelected(option.value)
      }}
      onBlurReset={() => setText(null)}
      {...props}
    />
  )
})

/** Combobox's surfaces on a field whose value is the text typed; options are suggestions. */
export const Autocomplete = forwardRef<HTMLInputElement, AutocompleteProps>(function Autocomplete(
  { value, defaultValue = '', onValueChange, options, ...props },
  ref,
) {
  const [text, setText] = useControllableState(value, defaultValue, onValueChange)
  return (
    <ComboCore
      ref={ref}
      mode="autocomplete"
      options={options}
      selected={null}
      text={text}
      onText={setText}
      onPick={(option) => setText(option.label)}
      onBlurReset={() => {}}
      {...props}
    />
  )
})
