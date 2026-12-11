import type { Meta, StoryObj } from '@storybook/react-vite'
import { Skeleton, SkeletonText } from './Skeleton'

const meta = {
  title: 'Status/Skeleton',
  component: Skeleton,
  subcomponents: { SkeletonText },
  parameters: {
    docs: {
      description: {
        component:
          '加载占位：和内容形状一致的柔和色块，带缓慢的闪光。属于装饰元素（`aria-hidden`），请在加载区域上设置 `aria-busy="true"` 并提供状态说明。',
      },
    },
  },
  argTypes: {
    shape: { description: '`text` 一行文字、`circle` 头像、`rect` 其它。' },
    width: { description: '宽度，数字为 px。' },
    height: { description: '高度，数字为 px。' },
    radius: { description: '圆角，默认由 shape 决定。' },
    animate: { description: '是否闪光。开启「减弱动态效果」时始终关闭。' },
  },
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
