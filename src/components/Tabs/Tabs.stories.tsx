import type { Meta, StoryObj } from '@storybook/react-vite'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'

const meta = {
  title: 'Controls/Tabs',
  component: Tabs,
  parameters: {
    docs: {
      description: {
        component:
          '分段控制 / 标签页，基于 Radix Tabs，选中项下是一块会滑动的玻璃指示器。用 `TabsList`、`TabsTrigger`、`TabsContent` 组合。',
      },
    },
  },
  argTypes: {
    defaultValue: { description: '非受控的初始标签。' },
    value: { description: '受控的当前标签。' },
    onValueChange: { description: '切换时调用。' },
    orientation: { description: '方向：`horizontal` 或 `vertical`。' },
  },
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

export const Segmented: Story = {
  render: () => (
    <Tabs defaultValue="day">
      <TabsList aria-label="Range">
        <TabsTrigger value="day">Day</TabsTrigger>
        <TabsTrigger value="week">Week</TabsTrigger>
        <TabsTrigger value="month">Month</TabsTrigger>
      </TabsList>
      <TabsContent value="day">Today’s route</TabsContent>
      <TabsContent value="week">This week</TabsContent>
      <TabsContent value="month">This month</TabsContent>
    </Tabs>
  ),
}
