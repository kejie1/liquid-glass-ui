import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Pagination } from './Pagination'

const meta = {
  title: 'Navigation/Pagination',
  component: Pagination,
  parameters: {
    docs: {
      description: {
        component:
          '分页器。`full` 是玻璃胶囊里的数字页码，`compact` 是「第 3 页，共 12 页」加两个箭头，适合窄屏。可受控也可非受控，文案可通过 `labels` 与 `locale` 本地化。',
      },
    },
  },
  argTypes: {
    count: { description: '总页数（至少为 1）。' },
    page: { description: '当前页，从 1 开始（受控）。' },
    defaultPage: { description: '非受控的初始页。' },
    onPageChange: { description: '页码改变时调用。' },
    siblings: { description: '当前页两侧显示的页数。' },
    boundaries: { description: '首尾始终显示的页数。' },
    variant: { description: '`full` 数字页码；`compact` 紧凑样式。' },
  },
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
