import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card'
import { Switch } from '../Switch'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './Collapsible'

const meta = {
  title: 'Content/Collapsible',
  parameters: {
    docs: {
      description: {
        component:
          '单个可展开、收起的区域，基于 Radix Collapsible：`CollapsibleTrigger` 切换 `CollapsibleContent`。多个互斥的区块请用 `Accordion`。',
      },
    },
  },
  component: Collapsible,
  argTypes: {
    defaultOpen: { description: '非受控时的初始打开状态。' },
    open: { description: '受控的打开状态，配合 `onOpenChange` 使用。' },
    disabled: { description: '禁用。' },
    onOpenChange: { description: '打开状态变化时调用，参数是新的状态。' },
    asChild: {
      description: '把行为合并到唯一的子元素上，而不是多渲染一层元素（Radix 的 `Slot`）。',
    },
  },
} satisfies Meta
export default meta
type Story = StoryObj

function Demo({ open, cjk = false }: { open?: boolean; cjk?: boolean }) {
  return (
    <Card style={{ width: 340, padding: '8px 0' }}>
      <Collapsible defaultOpen={open}>
        <CollapsibleTrigger>{cjk ? '高级选项' : 'Advanced'}</CollapsibleTrigger>
        <CollapsibleContent>
          <div style={{ display: 'grid', gap: 12 }}>
            <Switch label={cjk ? '使用代理' : 'Use proxy'} />
            <Switch label={cjk ? '低数据模式' : 'Low Data Mode'} defaultChecked />
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}

export const Closed: Story = { render: () => <Demo /> }
export const Open: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Demo open />,
}
export const OpenCJK: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Demo open cjk />,
}
