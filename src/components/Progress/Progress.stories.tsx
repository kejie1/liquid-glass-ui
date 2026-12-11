import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card'
import { Progress } from './Progress'

const meta = {
  title: 'Status/Progress',
  component: Progress,
  parameters: {
    docs: {
      description: {
        component: 'HIG 进度条：4px 的扁平轨道加主题色填充。`value` 为 `null` 时显示不确定进度。',
      },
    },
  },
  argTypes: {
    value: { description: '当前值；`null` 显示不确定进度条。', control: 'number' },
    max: { description: '最大值，默认 100。' },
    label: { description: '进度条上方的标签行。', control: 'text' },
    showValue: { description: '在标签行右端显示百分比。' },
    'aria-label': { description: '无障碍名称；没有可见文字时必须提供。' },
  },
} satisfies Meta<typeof Progress>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { 'aria-label': 'Upload', value: 42 },
  decorators: [
    (S) => (
      <div style={{ width: 300 }}>
        <S />
      </div>
    ),
  ],
}

export const Labelled: Story = {
  render: () => (
    <Card style={{ width: 340, padding: 20, display: 'grid', gap: 20 }}>
      <Progress label="Downloading maps" value={64} showValue />
      <Progress label="正在同步照片" value={18} showValue />
      <Progress label="Preparing…" value={null} />
    </Card>
  ),
}
