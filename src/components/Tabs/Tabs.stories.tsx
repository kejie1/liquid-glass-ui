import type { Meta, StoryObj } from '@storybook/react-vite'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'

const meta = {
  title: 'Controls/Tabs',
  component: Tabs,
  subcomponents: { TabsContent, TabsList, TabsTrigger },
  argTypes: {
    defaultValue: { control: false },
    value: { control: false },
    onValueChange: { control: false },
    dir: { control: false },
    activationMode: { control: false },
    asChild: {
      control: false,
    },
  },
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

export const Segmented: Story = {
  render: (args) => (
    <Tabs defaultValue="day" {...args}>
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
