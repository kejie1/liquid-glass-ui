import type { Meta, StoryObj } from '@storybook/react-vite'
import { SearchField } from './SearchField'

const meta = {
  title: 'Controls/SearchField',
  component: SearchField,
  argTypes: {
    'aria-label': { description: '无障碍名称；没有可见文字时必须提供。' },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 340 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SearchField>
export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = { args: { 'aria-label': 'Search' } }
export const Filled: Story = { args: { 'aria-label': 'Search', defaultValue: 'Half Dome' } }
export const CJK: Story = {
  args: { 'aria-label': '搜索', placeholder: '搜索地点、步道', defaultValue: '优胜美地' },
}
export const Disabled: Story = { args: { 'aria-label': 'Search', disabled: true } }
