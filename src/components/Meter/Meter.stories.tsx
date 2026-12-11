import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card'
import { Meter } from './Meter'

const meta = { title: 'Status/Meter', component: Meter } satisfies Meta
export default meta
type Story = StoryObj

export const Ranges: Story = {
  render: () => (
    <Card style={{ width: 340, padding: 20, display: 'grid', gap: 20 }}>
      <Meter label="iCloud 存储" value={38} max={50} valueText="38 GB / 50 GB" />
      <Meter label="Battery" value={82} low={20} high={50} optimum={100} valueText="82%" />
      <Meter label="Battery" value={35} low={20} high={50} optimum={100} valueText="35%" />
      <Meter label="电量不足" value={12} low={20} high={50} optimum={100} valueText="12%" />
    </Card>
  ),
}
