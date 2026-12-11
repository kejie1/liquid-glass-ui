import type { Meta, StoryObj } from '@storybook/react-vite'
import { Toolbar, ToolbarButton, ToolbarSeparator } from './Toolbar'

const meta = {
  title: 'Navigation/Toolbar',
  parameters: {
    docs: {
      description: {
        component:
          'iOS 悬浮工具栏：一个玻璃胶囊，里面是图标按钮 `ToolbarButton` 和分隔线 `ToolbarSeparator`。',
      },
    },
  },
  component: Toolbar,
  subcomponents: { ToolbarButton },
} satisfies Meta<typeof Toolbar>

export default meta
type Story = StoryObj<typeof meta>

export const Floating: Story = {
  render: (args) => (
    <Toolbar aria-label="Format" {...args}>
      <ToolbarButton aria-label="Bold">B</ToolbarButton>
      <ToolbarButton aria-label="Italic">I</ToolbarButton>
      <ToolbarSeparator />
      <ToolbarButton aria-label="Share" aria-pressed="true">
        ↑
      </ToolbarButton>
    </Toolbar>
  ),
}
