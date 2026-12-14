import type { Meta, StoryObj } from '@storybook/react-vite'
import { Skeleton, SkeletonText } from './Skeleton'

const meta = {
  title: 'Status/Skeleton',
  component: Skeleton,
  subcomponents: { SkeletonText },
  decorators: [
    (Story) => (
      <div style={{ width: 402, display: 'grid', gap: 18 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Skeleton>
export default meta
type Story = StoryObj<typeof meta>

function Row() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 20px' }}>
      <Skeleton shape="circle" />
      <div style={{ flex: 1 }}>
        <Skeleton shape="text" width="55%" />
        <Skeleton shape="text" width="85%" style={{ fontSize: 13 }} />
      </div>
    </div>
  )
}

export const ListLoading: Story = {
  render: () => (
    <div
      className="lg-standard"
      aria-busy="true"
      aria-label="Loading messages"
      role="group"
      style={{ paddingBlock: 6 }}
    >
      <Row />
      <Row />
      <Row />
      <Row />
    </div>
  ),
}

export const CardLoading: Story = {
  render: () => (
    <div
      className="lg-standard"
      aria-busy="true"
      aria-label="Loading article"
      role="group"
      style={{ padding: 20 }}
    >
      <Skeleton height={160} radius={14} />
      <div style={{ height: 14 }} />
      <Skeleton shape="text" width="70%" style={{ fontSize: 22 }} />
      <SkeletonText lines={3} />
    </div>
  ),
}

/** `animate={false}`: the still placeholder Reduce Motion always gets. */
export const Static: Story = {
  render: () => (
    <div
      className="lg-standard"
      style={{ padding: 20 }}
      aria-busy="true"
      aria-label="Loading"
      role="group"
    >
      <SkeletonText lines={4} animate={false} />
    </div>
  ),
}
