import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import { Empty, EmptySearch } from './Empty'

const meta = {
  title: 'Content/Empty',
  component: Empty,
  subcomponents: { EmptySearch },
  parameters: {
    docs: {
      description: {
        component:
          'iOS 的 ContentUnavailableView：居中的图标、粗体标题、次级说明和可选操作，用于空列表、无搜索结果与离线状态。',
      },
    },
  },
  argTypes: {
    icon: { description: '标题上方的大图标。', control: false },
    title: { description: '标题（必填）。', control: 'text' },
    description: { description: '次级说明。', control: 'text' },
    actions: { description: '文字下方的按钮。', control: false },
    variant: { description: '`plain` 直接放在页面上；`card` 放在内容材质上。' },
    headingAs: { description: '标题使用的元素，默认 h2。', control: false },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 402, display: 'grid', gap: 18 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Empty>
export default meta
type Story = StoryObj<typeof meta>

function TrayGlyph() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinejoin="round"
    >
      <path d="M6 28 12 9h24l6 19v10a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V28Z" />
      <path d="M6 28h11a7 7 0 0 0 14 0h11" />
    </svg>
  )
}
function WifiOffGlyph() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
    >
      <path d="M5 18a28 28 0 0 1 38 0M11 25a19 19 0 0 1 26 0M17 32a10 10 0 0 1 14 0" />
      <circle cx="24" cy="39" r="1.6" fill="currentColor" />
      <path d="m8 6 32 36" />
    </svg>
  )
}

export const Default: Story = {
  args: { title: 'No Mail' },
  render: (args) => (
    <Empty
      icon={<TrayGlyph />}
      description="New messages you receive appear here."
      actions={<Button variant="tinted">Refresh</Button>}
      {...args}
    />
  ),
}

export const Search: Story = {
  args: { title: '' },
  render: () => <EmptySearch query="Half Dom" />,
}

export const InCard: Story = {
  args: { title: '' },
  render: () => (
    <Empty
      variant="card"
      icon={<WifiOffGlyph />}
      title="You’re Offline"
      description="Connect to the internet to see trail conditions."
      actions={
        <>
          <Button variant="plain">Settings</Button>
          <Button variant="prominent">Try Again</Button>
        </>
      }
    />
  ),
}

export const CJK: Story = {
  args: { title: '' },
  render: () => (
    <>
      <EmptySearch query="半圆顶" locale="zh-CN" />
      <Empty
        variant="card"
        icon={<TrayGlyph />}
        title="没有邮件"
        description="你收到的新邮件会显示在这里。"
      />
    </>
  ),
}
