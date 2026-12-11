import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card'
import { ScrollArea } from './ScrollArea'

const meta = {
  title: 'Content/ScrollArea',
  component: ScrollArea,
  argTypes: {
    type: {
      description:
        '滚动条何时显示：`hover`（悬停时）、`scroll`（滚动时）、`auto`（内容溢出时）、`always`（一直显示）。',
    },
    dir: { description: '文字方向：`ltr` 或 `rtl`；不写就继承页面。' },
    scrollHideDelay: { description: '滚动条在离开悬停或停止滚动后，多久（毫秒）隐藏，默认 600。' },
    asChild: {
      description: '把行为合并到唯一的子元素上，而不是多渲染一层元素（Radix 的 `Slot`）。',
    },
  },
} satisfies Meta
export default meta
type Story = StoryObj

const tags = [
  '优胜美地',
  'Zion',
  '黄山',
  'Banff',
  'Kyoto',
  '九寨沟',
  'Patagonia',
  'Iceland',
  '张家界',
  'Dolomites',
  'Lofoten',
  '桂林',
  'Moab',
  'Big Sur',
  '稻城亚丁',
]

export const Vertical: Story = {
  render: () => (
    <Card style={{ width: 320, padding: 0, overflow: 'hidden' }}>
      <ScrollArea
        type="always"
        style={{ height: 260 }}
        viewportProps={{ 'aria-label': 'Places', tabIndex: 0 }}
      >
        <div style={{ padding: '8px 20px' }}>
          {tags.map((tag) => (
            <div key={tag} className="lg-list-row-demo" style={{ padding: 0 }}>
              {tag}
            </div>
          ))}
        </div>
      </ScrollArea>
    </Card>
  ),
}

export const Horizontal: Story = {
  render: () => (
    <ScrollArea orientation="horizontal" type="always" style={{ width: 360 }}>
      <div style={{ display: 'flex', gap: 10, padding: '4px 0 16px' }}>
        {tags.map((tag) => (
          <div key={tag} className="lg-scroll-demo-chip">
            {tag}
          </div>
        ))}
      </div>
    </ScrollArea>
  ),
}
