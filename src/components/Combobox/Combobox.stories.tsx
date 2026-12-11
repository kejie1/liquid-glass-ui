import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useRef } from 'react'
import { Combobox } from './Combobox'

const meta = {
  title: 'Forms/Combobox',
  component: Combobox,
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

const parks = [
  { value: 'yose', label: 'Yosemite', description: 'California' },
  { value: 'zion', label: 'Zion', description: 'Utah' },
  { value: 'yell', label: 'Yellowstone', description: 'Wyoming' },
  { value: 'jiuz', label: '九寨沟', description: '四川' },
  { value: 'zhang', label: '张家界', description: '湖南' },
  { value: 'huang', label: '黄山', description: '安徽', disabled: true },
]

function Opened({ typed }: { typed?: string }) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const input = ref.current
    if (!input) return
    input.focus()
    if (typed) {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
      setter?.call(input, typed)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    } else {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    }
  }, [typed])
  return (
    <Combobox
      ref={ref}
      aria-label="Park"
      options={parks}
      defaultValue="zion"
      placeholder="Search parks"
    />
  )
}

export const Closed: Story = {
  render: (args) => (
    <Combobox aria-label="Park" options={parks} placeholder="Search parks" {...args} />
  ),
}
export const Open: Story = { render: () => <Opened /> }
export const FilteredCJK: Story = { render: () => <Opened typed="张" /> }
export const NoResults: Story = { render: () => <Opened typed="Grand" /> }
