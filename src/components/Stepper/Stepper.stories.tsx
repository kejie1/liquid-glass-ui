import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Card } from '../Card'
import { Stepper } from './Stepper'

const meta = {
  title: 'Controls/Stepper',
  component: Stepper,
  argTypes: {
    'aria-label': { description: '无障碍名称；没有可见文字时必须提供。' },
  },
} satisfies Meta<typeof Stepper>
export default meta
type Story = StoryObj<typeof meta>

function Row({
  label,
  initial,
  min,
  max,
}: {
  label: string
  initial: number
  min?: number
  max?: number
}) {
  const [value, setValue] = useState(initial)
  return (
    <div className="lg-list-row-demo">
      <span>
        {label}: <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{value}</strong>
      </span>
      <Stepper aria-label={label} value={value} min={min} max={max} onValueChange={setValue} />
    </div>
  )
}

export const Default: Story = { args: { 'aria-label': 'Count', defaultValue: 2, min: 0, max: 10 } }

export const InAList: Story = {
  render: () => (
    <Card style={{ width: 360, padding: '6px 0' }}>
      <Row label="Guests" initial={2} min={1} max={8} />
      <Row label="入住天数" initial={1} min={1} max={30} />
      <Row label="房间 (max)" initial={4} min={1} max={4} />
    </Card>
  ),
}

export const Disabled: Story = { args: { 'aria-label': 'Count', defaultValue: 2, disabled: true } }
