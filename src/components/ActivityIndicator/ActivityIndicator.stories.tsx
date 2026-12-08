import type { Meta, StoryObj } from '@storybook/react-vite'
import { GlassSurface } from '../GlassSurface'
import { ActivityIndicator } from './ActivityIndicator'

const meta = {
  title: 'Status/ActivityIndicator',
  component: ActivityIndicator,
} satisfies Meta<typeof ActivityIndicator>
export default meta
type Story = StoryObj<typeof meta>

export const Medium: Story = { args: { size: 'medium' } }
export const Large: Story = { args: { size: 'large' } }

export const OnGlass: Story = {
  render: () => (
    <GlassSurface radius="card" elevation="float" style={{ padding: '18px 22px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 17 }}>
        <ActivityIndicator label="正在加载" />
        <span>正在加载… Loading</span>
      </div>
    </GlassSurface>
  ),
}
