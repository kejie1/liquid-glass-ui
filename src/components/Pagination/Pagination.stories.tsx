import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Pagination } from './Pagination'

const meta = {
  title: 'Navigation/Pagination',
  component: Pagination,
} satisfies Meta<typeof Pagination>
export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  args: { count: 12 },
  render: () => {
    function Demo() {
      const [page, setPage] = useState(5)
      return (
        <div style={{ display: 'grid', gap: 18, justifyItems: 'start' }}>
          <Pagination aria-label="Results pages" count={12} page={page} onPageChange={setPage} />
          <Pagination aria-label="Short list pages" count={5} defaultPage={1} />
          <Pagination aria-label="Archive pages" count={40} defaultPage={38} siblings={1} />
          <Pagination
            aria-label="Results pages, compact"
            count={12}
            page={page}
            onPageChange={setPage}
            variant="compact"
          />
          <Pagination aria-label="Disabled pages" count={8} defaultPage={3} disabled />
        </div>
      )
    }
    return <Demo />
  },
}

export const CJK: Story = {
  args: { count: 20 },
  render: () => (
    <div style={{ display: 'grid', gap: 18, justifyItems: 'start' }}>
      <Pagination count={20} defaultPage={7} locale="zh-CN" />
      <Pagination
        aria-label="分页（紧凑）"
        count={20}
        defaultPage={7}
        locale="zh-CN"
        variant="compact"
      />
    </div>
  ),
}
