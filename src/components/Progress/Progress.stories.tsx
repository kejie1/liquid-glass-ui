import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card'
import { Progress } from './Progress'

const meta = { title: 'Status/Progress', component: Progress } satisfies Meta<typeof Progress>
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
