import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { PageControl } from './PageControl'

const meta = { title: 'Navigation/PageControl', component: PageControl } satisfies Meta
export default meta
type Story = StoryObj

function Pager() {
  const [page, setPage] = useState(1)
  return (
    <div style={{ display: 'grid', gap: 14, justifyItems: 'center' }}>
      <div className="lg-pager-demo">{['优胜美地', 'Zion', '黄山', 'Banff', 'Kyoto'][page]}</div>
      <PageControl
        count={5}
        value={page}
        onValueChange={setPage}
        pageLabel={(n, total) => `第 ${n} 页，共 ${total} 页`}
      />
    </div>
  )
}

export const States: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24, justifyItems: 'center' }}>
      <PageControl count={3} />
      <PageControl count={6} defaultValue={2} platter />
      <PageControl count={8} defaultValue={7} />
    </div>
  ),
}
export const Interactive: Story = { render: () => <Pager /> }

/** White dots for sitting directly over a photo; the platter keeps them readable on busy ones. */
export const OnMedia: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 22, justifyItems: 'center', padding: 8 }}>
      <PageControl count={5} defaultValue={1} variant="onMedia" />
      <PageControl count={5} defaultValue={3} variant="onMedia" platter />
    </div>
  ),
}
