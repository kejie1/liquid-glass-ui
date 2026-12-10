import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { nextSelection, selectAllState, toggleAllSelection } from './selection'
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from './Table'

const ROWS = ['a', 'b', 'c', 'd', 'e']

function Demo({
  initial = [],
  onChange,
  rows = ROWS,
}: {
  initial?: string[]
  onChange?: (keys: string[]) => void
  rows?: string[]
}) {
  const [keys, setKeys] = useState(initial)
  return (
    <Table
      aria-label="Letters"
      selectable
      selectedKeys={keys}
      onSelectionChange={(next) => {
        setKeys(next)
        onChange?.(next)
      }}
    >
      <TableHeader>
        <TableRow>
          <TableHead>Letter</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 ? (
          <TableEmpty colSpan={1}>None</TableEmpty>
        ) : (
          rows.map((r) => (
            <TableRow key={r} value={r}>
              <TableCell>Row {r.toUpperCase()}</TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}

const all = () => screen.getByRole('checkbox', { name: 'Select all rows' })
const row = (r: string) => screen.getByRole('checkbox', { name: `Select Row ${r}` })

describe('selection helpers', () => {
  it('toggles, ranges both ways, and keeps screen order', () => {
    expect(nextSelection([], ROWS, 'c')).toEqual(['c'])
    expect(nextSelection(['c'], ROWS, 'c')).toEqual([])
    expect(nextSelection(['b'], ROWS, 'e', 'b')).toEqual(['b', 'c', 'd', 'e'])
    expect(nextSelection(['d'], ROWS, 'a', 'd')).toEqual(['a', 'b', 'c', 'd'])
    expect(nextSelection(['a', 'b', 'c', 'd'], ROWS, 'c', 'a')).toEqual(['d'])
    expect(nextSelection(['zz', 'e'], ROWS, 'a')).toEqual(['a', 'e', 'zz'])
  })
  it('select all keeps off-screen keys', () => {
    expect(toggleAllSelection(['zz', 'b'], ROWS)).toEqual(['a', 'b', 'c', 'd', 'e', 'zz'])
    expect(toggleAllSelection([...ROWS, 'zz'], ROWS)).toEqual(['zz'])
    expect(selectAllState(new Set(), ROWS)).toBe(false)
    expect(selectAllState(new Set(['a']), ROWS)).toBe('indeterminate')
    expect(selectAllState(new Set(ROWS), ROWS)).toBe(true)
    expect(selectAllState(new Set(['a']), [])).toBe(false)
  })
})

describe('Table selection', () => {
  it('adds a checkbox column with a mixed select-all header', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Demo onChange={onChange} />)
    expect(all()).toHaveAttribute('aria-checked', 'false')
    await user.click(row('B'))
    expect(onChange).toHaveBeenLastCalledWith(['b'])
    expect(all()).toHaveAttribute('aria-checked', 'mixed')
    expect(row('B').closest('tr')).toHaveAttribute('data-state', 'selected')
    await user.click(all())
    expect(onChange).toHaveBeenLastCalledWith(ROWS)
    expect(all()).toHaveAttribute('aria-checked', 'true')
    await user.click(all())
    expect(onChange).toHaveBeenLastCalledWith([])
    // Footer rows get a spacer cell so columns line up.
    const foot = screen.getByText('Total').closest('tr')!
    expect(foot.cells).toHaveLength(2)
  })

  it('Shift-click selects a range from the last toggled row', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Demo onChange={onChange} />)
    await user.click(row('B'))
    await user.keyboard('{Shift>}')
    await user.click(row('D'))
    await user.keyboard('{/Shift}')
    expect(onChange).toHaveBeenLastCalledWith(['b', 'c', 'd'])
  })

  it('Space toggles and Shift+Space extends from the keyboard', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Demo onChange={onChange} />)
    row('A').focus()
    await user.keyboard(' ')
    expect(onChange).toHaveBeenLastCalledWith(['a'])
    row('C').focus()
    await user.keyboard('{Shift>} {/Shift}')
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b', 'c'])
    all().focus()
    await user.keyboard(' ')
    expect(onChange).toHaveBeenLastCalledWith(ROWS)
  })

  it('works uncontrolled, and spans the empty state across the checkbox column', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    const { rerender } = render(
      <Table
        aria-label="T"
        selectable
        defaultSelectedKeys={['x']}
        onSelectionChange={onSelectionChange}
      >
        <TableBody>
          <TableRow value="x" selectLabel="Pick X">
            <TableCell>X</TableCell>
          </TableRow>
          <TableRow value="y" selectLabel="Pick Y">
            <TableCell>Y</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )
    expect(screen.getByRole('checkbox', { name: 'Pick X' })).toHaveAttribute('aria-checked', 'true')
    await user.click(screen.getByRole('checkbox', { name: 'Pick Y' }))
    expect(onSelectionChange).toHaveBeenLastCalledWith(['x', 'y'])
    expect(screen.getByRole('checkbox', { name: 'Pick Y' })).toHaveAttribute('aria-checked', 'true')
    rerender(<Demo rows={[]} />)
    expect(screen.getByText('None')).toHaveAttribute('colspan', '2')
    expect(all()).toBeDisabled()
  })

  it('leaves tables without selectable untouched', () => {
    render(
      <Table aria-label="Plain">
        <TableBody>
          <TableRow value="a">
            <TableCell>A</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )
    expect(screen.queryByRole('checkbox')).toBeNull()
    expect(screen.getByText('A').closest('tr')!.cells).toHaveLength(1)
  })
})
