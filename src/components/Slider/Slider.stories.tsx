import type { Meta, StoryObj } from '@storybook/react-vite'
import { Slider } from './Slider'

const meta = {
  title: 'Controls/Slider',
  component: Slider,
  parameters: {
    docs: {
      description: {
        component:
          'iOS 滑块：扁平轨道、主题色填充、按住时变成透明镜头的白色胶囊把手。传两个值即可得到区间滑块。',
      },
    },
  },
  argTypes: {
    thumbLabel: {
      description: '把手的无障碍名称：一个字符串用于所有把手，或每个把手一个。',
      control: false,
    },
    min: { description: '最小值。' },
    max: { description: '最大值。' },
    step: { description: '步长。' },
    defaultValue: { description: '非受控的初始值数组，例如 `[40]`。' },
    onValueChange: { description: '拖动时调用。' },
    onValueCommit: { description: '松手时调用。' },
    name: { description: '表单字段名；设置后值会随原生表单一起提交。' },
    disabled: { description: '禁用。' },
    orientation: { description: '方向：`horizontal` 或 `vertical`。' },
    dir: { description: '文字方向：`ltr` 或 `rtl`；不写就继承页面。' },
    minStepsBetweenThumbs: { description: '范围滑块两个滑块之间至少相隔多少步。' },
    value: { description: '受控的值数组：一个滑块一个值，范围滑块有两个。' },
    inverted: { description: '反转方向：最小值在右边（或下边）。' },
    form: { description: '关联的 `<form>` 的 id，用于控件在表单之外时。' },
    asChild: {
      description: '把行为合并到唯一的子元素上，而不是多渲染一层元素（Radix 的 `Slot`）。',
    },
    'aria-label': { description: '无障碍名称；没有可见文字时必须提供。' },
  },
} satisfies Meta<typeof Slider>
export default meta
type Story = StoryObj<typeof meta>

const column = { display: 'grid', gap: 28, width: 320 } as const
const label = { fontSize: 15, color: 'var(--lg-secondary)', marginBottom: 6 } as const

export const Default: Story = { args: { 'aria-label': 'Volume', defaultValue: [40] } }

export const States: Story = {
  render: () => (
    <div style={column}>
      <div>
        <div style={label}>Brightness</div>
        <Slider aria-label="Brightness" defaultValue={[64]} />
      </div>
      <div>
        <div style={label}>价格区间 ¥200 – ¥800</div>
        <Slider thumbLabel={['最低价', '最高价']} defaultValue={[20, 80]} />
      </div>
      <div>
        <div style={label}>Disabled</div>
        <Slider aria-label="Disabled" defaultValue={[30]} disabled />
      </div>
    </div>
  ),
}

/** The knob as it looks while held: swollen into a clear lens over the track. */
export const Active: Story = {
  render: () => (
    <div style={column}>
      <Slider aria-label="音量" defaultValue={[55]} />
    </div>
  ),
}
