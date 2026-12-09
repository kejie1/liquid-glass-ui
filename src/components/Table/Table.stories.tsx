import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../Button'
import { Checkbox } from '../Checkbox'
import { Empty } from '../Empty'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  sortRows,
  type TableSortDirection,
} from './Table'

const meta = {
  title: 'Content/Table',
  decorators: [
    (Story) => (
      <div style={{ width: 620 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta
export default meta
type Story = StoryObj

interface Trail {
  id: string
  name: string
  park: string
  miles: number
  gain: number
}
const TRAILS: Trail[] = [
  { id: 't1', name: 'Mist Trail', park: 'Yosemite', miles: 5.4, gain: 1000 },
  { id: 't2', name: 'Angels Landing', park: 'Zion', miles: 5.4, gain: 1488 },
  { id: 't3', name: 'Half Dome', park: 'Yosemite', miles: 14.2, gain: 4800 },
  { id: 't4', name: 'Delicate Arch', park: 'Arches', miles: 3.2, gain: 629 },
  { id: 't5', name: 'Grinnell Glacier', park: 'Glacier', miles: 10.6, gain: 1600 },
]

type Key = 'name' | 'park' | 'miles' | 'gain'

function TrailTable({
  variant = 'grouped',
  rows = TRAILS,
  maxHeight,
}: {
  variant?: 'grouped' | 'plain'
  rows?: Trail[]
  maxHeight?: number
}) {
  const [sort, setSort] = useState<{ key: Key; dir: TableSortDirection }>({
    key: 'miles',
    dir: 'ascending',
  })
  const [selected, setSelected] = useState<Set<string>>(() => new Set(['t3']))
  const sorted = sortRows(rows, sort.key, sort.dir)
  const head = (key: Key, label: string, align?: 'end') => (
    <TableHead
      align={align}
      sort={sort.key === key ? sort.dir : 'none'}
      onSort={(dir) => setSort({ key, dir })}
    >
      {label}
    </TableHead>
  )
  const all = rows.length > 0 && rows.every((r) => selected.has(r.id))
  const some = rows.some((r) => selected.has(r.id))
  return (
    <Table
      variant={variant}
      stickyHeader={maxHeight !== undefined}
      maxHeight={maxHeight}
      scrollLabel="Trails"
    >
      <TableCaption>Trails</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <Checkbox
              aria-label="Select all trails"
              checked={all ? true : some ? 'indeterminate' : false}
              onCheckedChange={() => setSelected(all ? new Set() : new Set(rows.map((r) => r.id)))}
            />
          </TableHead>
          {head('name', 'Name')}
          {head('park', 'Park')}
          {head('miles', 'Miles', 'end')}
          {head('gain', 'Gain (ft)', 'end')}
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.length === 0 ? (
          <TableEmpty colSpan={5}>
            <Empty
              title="No Trails"
              description="Trails you save appear here."
              actions={<Button variant="tinted">Browse Trails</Button>}
            />
          </TableEmpty>
        ) : (
          sorted.map((t) => (
            <TableRow key={t.id} selected={selected.has(t.id)}>
              <TableCell>
                <Checkbox
                  aria-label={`Select ${t.name}`}
                  checked={selected.has(t.id)}
                  onCheckedChange={(on) => {
                    const next = new Set(selected)
                    if (on) next.add(t.id)
                    else next.delete(t.id)
                    setSelected(next)
                  }}
                />
              </TableCell>
              <TableCell>{t.name}</TableCell>
              <TableCell muted>{t.park}</TableCell>
              <TableCell align="end">{t.miles.toFixed(1)}</TableCell>
              <TableCell align="end" muted>
                {t.gain.toLocaleString('en-US')}
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  )
}

export const Grouped: Story = { render: () => <TrailTable /> }
export const Plain: Story = { render: () => <TrailTable variant="plain" /> }

const MANY: Trail[] = Array.from({ length: 24 }, (_, i) => ({
  id: `m${i}`,
  name: `${TRAILS[i % 5].name} ${Math.floor(i / 5) + 1}`,
  park: TRAILS[i % 5].park,
  miles: Math.round((2 + ((i * 37) % 130) / 10) * 10) / 10,
  gain: 300 + ((i * 271) % 4200),
}))

export const StickyHeader: Story = { render: () => <TrailTable rows={MANY} maxHeight={360} /> }
export const EmptyState: Story = { render: () => <TrailTable rows={[]} /> }

export const CJK: Story = {
  render: () => (
    <Table variant="grouped" aria-label="本月账单">
      <TableHeader>
        <TableRow>
          <TableHead>项目</TableHead>
          <TableHead>日期</TableHead>
          <TableHead align="end">金额</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow interactive>
          <TableCell>iCloud+ 200 GB</TableCell>
          <TableCell muted>12月1日</TableCell>
          <TableCell align="end">¥21.00</TableCell>
        </TableRow>
        <TableRow interactive>
          <TableCell>Apple Music 个人</TableCell>
          <TableCell muted>12月3日</TableCell>
          <TableCell align="end">¥11.00</TableCell>
        </TableRow>
        <TableRow interactive>
          <TableCell>App Store 购买</TableCell>
          <TableCell muted>12月7日</TableCell>
          <TableCell align="end">¥6.00</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>合计</TableCell>
          <TableCell align="end">¥38.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
}
