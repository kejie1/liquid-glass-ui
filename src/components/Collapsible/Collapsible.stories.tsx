import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card'
import { Switch } from '../Switch'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './Collapsible'

const meta = {
  title: 'Content/Collapsible',
  component: Collapsible,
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
