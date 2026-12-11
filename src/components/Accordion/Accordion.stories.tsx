import type { Meta, StoryObj } from '@storybook/react-vite'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './Accordion'

const meta = {
  title: 'Content/Accordion',
  component: Accordion,
  subcomponents: { AccordionItem },
  argTypes: {
    value: { control: false },
    defaultValue: { control: false },
    onValueChange: { control: false },
    orientation: { control: false },
    dir: { control: false },
    type: { description: '`single` 同时只展开一项，`multiple` 可以展开多项。', control: false },
    asChild: {
      description: '把行为合并到唯一的子元素上，而不是多渲染一层元素（Radix 的 `Slot`）。',
      control: false,
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 380 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta
export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => (
    <Accordion type="single" collapsible defaultValue="hours" {...args}>
      <AccordionItem value="hours">
        <AccordionTrigger>Opening Hours</AccordionTrigger>
        <AccordionContent>
          Open all year, 24 hours a day. Some roads close in winter.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="fees">
        <AccordionTrigger>Entrance Fees</AccordionTrigger>
        <AccordionContent>$35 per vehicle, valid for seven days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="pets">
        <AccordionTrigger>Pets</AccordionTrigger>
        <AccordionContent>Leashed pets are allowed on paved paths only.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
}

export const CJK: Story = {
  render: () => (
    <Accordion type="multiple" defaultValue={['a']}>
      <AccordionItem value="a">
        <AccordionTrigger>开放时间</AccordionTrigger>
        <AccordionContent>全年开放，全天 24 小时。冬季部分道路封闭。</AccordionContent>
      </AccordionItem>
      <AccordionItem value="b">
        <AccordionTrigger>门票价格 Entrance</AccordionTrigger>
        <AccordionContent>每辆车 35 美元，七天内有效。</AccordionContent>
      </AccordionItem>
      <AccordionItem value="c">
        <AccordionTrigger>携带宠物</AccordionTrigger>
        <AccordionContent>宠物须拴绳，仅可在铺装道路上行走。</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
}
