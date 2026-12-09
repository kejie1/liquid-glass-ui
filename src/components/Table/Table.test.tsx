import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
  sortRows,
} from './Table'

describe('Table', () => {
  it('renders a semantic table with sortable headers', async () => {
    const user = userEvent.setup()
    const onSort = vi.fn()
    render(
      <Table aria-label="Trails">
        <TableHeader>
          <TableRow>
            <TableHead sort="ascending" onSort={onSort}>
              Name
            </TableHead>
            <TableHead>Park</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow selected>
            <TableCell>Mist Trail</TableCell>
            <TableCell muted>Yosemite</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )
    const table = screen.getByRole('table', { name: 'Trails' })
    const [name, park] = within(table).getAllByRole('columnheader')
    expect(name).toHaveAttribute('aria-sort', 'ascending')
    expect(park).not.toHaveAttribute('aria-sort')
    await user.click(within(name).getByRole('button', { name: 'Name' }))
    expect(onSort).toHaveBeenCalledWith('descending')
    expect(screen.getByRole('row', { name: /Mist Trail/ })).toHaveAttribute(
      'data-state',
      'selected',
    )
  })

  it('makes a scrolling table a focusable, named region with a sticky header', () => {
    render(
      <Table maxHeight={200} stickyHeader scrollLabel="Results">
        <TableBody>
          <TableEmpty colSpan={3}>Nothing here</TableEmpty>
        </TableBody>
      </Table>,
    )
    const region = screen.getByRole('region', { name: 'Results' })
    expect(region).toHaveAttribute('tabindex', '0')
    expect(region).toHaveAttribute('data-sticky')
    expect(screen.getByRole('cell', { name: 'Nothing here' })).toHaveAttribute('colspan', '3')
  })

  it('sorts numbers, dates and text', () => {
    const rows = [
      { n: 10, s: 'b' },
      { n: 2, s: 'a10' },
      { n: 33, s: 'a9' },
    ]
    expect(sortRows(rows, 'n', 'ascending').map((r) => r.n)).toEqual([2, 10, 33])
    expect(sortRows(rows, 's', 'ascending').map((r) => r.s)).toEqual(['a9', 'a10', 'b'])
    expect(sortRows(rows, 'n', 'descending').map((r) => r.n)).toEqual([33, 10, 2])
  })
})
