import type { Meta, StoryObj } from '@storybook/react-vite'
import { Slider } from './Slider'

const meta = {
  title: 'Controls/Slider',
  component: Slider,
  argTypes: {
    'aria-label': { control: 'text' },
    thumbLabel: {
      control: false,
    },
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
