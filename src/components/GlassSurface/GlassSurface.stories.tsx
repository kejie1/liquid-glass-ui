import type { Meta, StoryObj } from '@storybook/react-vite'
import { Glass, GlassSurface } from './GlassSurface'

const meta = {
  title: 'Material/GlassSurface',
  parameters: {
    docs: {
      description: {
        component:
          '玻璃表面：整个库的基础材质。给任意内容套上折射玻璃，用 `material`（`regular`、`clear`、`thick`）、`radius`、`elevation` 调整；其它组件都建立在它上面。`Glass` 是它的简写别名。',
      },
    },
  },
  component: GlassSurface,
  subcomponents: { Glass },
  argTypes: {
    as: { control: false },
    tail: { control: false },
    style: { description: '内联样式。', control: false },
  },
  args: { children: 'Liquid Glass', style: { padding: '18px 22px', width: 280 } },
} satisfies Meta<typeof GlassSurface>

export default meta
type Story = StoryObj<typeof meta>

export const Regular: Story = { args: { material: 'regular', radius: 'card' } }
export const Clear: Story = {
  args: { material: 'clear', radius: 'pill', children: 'Clear capsule' },
}
export const Thick: Story = {
  args: { material: 'thick', radius: 'sheet', children: 'Thick sheet' },
}
export const Floating: Story = {
  args: { elevation: 'float', radius: 'pill', children: 'Floating pill' },
}

export const Materials: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
      <GlassSurface material="clear" radius="pill" style={{ padding: '14px 18px' }}>
        Clear
      </GlassSurface>
      <GlassSurface material="regular" radius="card" style={{ padding: '18px 22px' }}>
        Regular
      </GlassSurface>
      <GlassSurface
        material="thick"
        radius="sheet"
        elevation="float"
        style={{ padding: '22px 26px' }}
      >
        Thick
      </GlassSurface>
    </div>
  ),
}
