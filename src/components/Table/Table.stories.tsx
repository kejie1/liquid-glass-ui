import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../Button'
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
  component: Table,
  subcomponents: { TableCell, TableEmpty, TableHead, TableRow },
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
  const [selected, setSelected] = useState<string[]>(['t3'])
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
  return (
    <Table
      variant={variant}
      stickyHeader={maxHeight !== undefined}
      maxHeight={maxHeight}
      scrollLabel="Trails"
      selectable
      selectedKeys={selected}
      onSelectionChange={setSelected}
      selectAllLabel="Select all trails"
    >
      <TableCaption>Trails</TableCaption>
      <TableHeader>
        <TableRow>
          {head('name', 'Name')}
          {head('park', 'Park')}
          {head('miles', 'Miles', 'end')}
          {head('gain', 'Gain (ft)', 'end')}
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.length === 0 ? (
          <TableEmpty colSpan={4}>
            <Empty
              title="No Trails"
              description="Trails you save appear here."
              actions={<Button variant="tinted">Browse Trails</Button>}
            />
          </TableEmpty>
        ) : (
          sorted.map((t) => (
            <TableRow key={t.id} value={t.id}>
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

/** Built-in selection: the header checkbox selects every row (mixed when some are), Shift-click
 * or Shift+Space selects a range, and Space toggles the focused checkbox. */
export const SelectAll: Story = {
  render: function Render() {
    const [keys, setKeys] = useState<string[]>(['t2', 't4'])
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <Table
          selectable
          selectedKeys={keys}
          onSelectionChange={setKeys}
          selectAllLabel="全选"
          aria-label="步道"
        >
          <TableHeader>
            <TableRow>
              <TableHead>名称</TableHead>
              <TableHead>公园</TableHead>
              <TableHead align="end">里程</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {TRAILS.map((t) => (
              <TableRow key={t.id} value={t.id} selectLabel={`选择 ${t.name}`}>
                <TableCell>{t.name}</TableCell>
                <TableCell muted>{t.park}</TableCell>
                <TableCell align="end">{t.miles.toFixed(1)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p style={{ margin: 0, font: '15px var(--lg-font)' }} aria-live="polite">
          已选 {keys.length} 项{keys.length ? `：${keys.join(', ')}` : ''}
        </p>
      </div>
    )
  },
}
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
