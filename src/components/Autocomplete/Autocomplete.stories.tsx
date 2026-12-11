import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useRef } from 'react'
import { Autocomplete } from './Autocomplete'

const meta = {
  title: 'Forms/Autocomplete',
  parameters: {
    docs: {
      description: {
        component:
          '自动补全：边输入边过滤建议列表的文本框，同时允许输入列表以外的内容；和 `Combobox` 共用同一套输入框和弹层。',
      },
    },
  },
  component: Autocomplete,
  argTypes: {
    value: { control: false },
    defaultValue: { control: false },
    onValueChange: { control: false },
    options: { control: false },
    emptyText: { control: false },
    filter: { control: false },
    openLabel: { control: false },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta
export default meta
type Story = StoryObj

const cities = [
  '上海 Shanghai',
  '深圳 Shenzhen',
  '杭州 Hangzhou',
  'San Francisco',
  'San José',
  'Santa Cruz',
].map((label) => ({ value: label, label }))

function Typed({ text }: { text: string }) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const input = ref.current
    if (!input) return
    input.focus()
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
    setter?.call(input, text)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }, [text])
  return <Autocomplete ref={ref} aria-label="City" options={cities} placeholder="城市 City" />
}

export const Empty: Story = {
  render: (args) => (
    <Autocomplete aria-label="City" options={cities} placeholder="城市 City" {...args} />
  ),
}
export const Suggesting: Story = { render: () => <Typed text="San" /> }
export const SuggestingCJK: Story = { render: () => <Typed text="深" /> }
