import type { Meta, StoryObj } from '@storybook/react-vite'
import { ToggleGroup, ToggleGroupItem } from './ToggleGroup'

const meta = {
  title: 'Controls/ToggleGroup',
  component: ToggleGroup,
  subcomponents: { ToggleGroupItem },
  argTypes: {
    value: { control: false },
    defaultValue: { control: false },
    onValueChange: { control: false },
    rovingFocus: { control: false },
    loop: { control: false },
    orientation: { control: false },
    dir: { control: false },
    type: { control: false },
    asChild: {
      control: false,
    },
  },
} satisfies Meta
export default meta
type Story = StoryObj

function Glyph({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  )
}

export const Single: Story = {
  render: (args) => (
    <ToggleGroup type="single" defaultValue="center" aria-label="Alignment" {...args}>
      <ToggleGroupItem value="left" aria-label="Align left">
        <Glyph d="M4 6h16M4 10h10M4 14h16M4 18h10" />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center">
        <Glyph d="M4 6h16M7 10h10M4 14h16M7 18h10" />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right">
        <Glyph d="M4 6h16M10 10h10M4 14h16M10 18h10" />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
}

export const MultipleCJK: Story = {
  render: () => (
    <ToggleGroup type="multiple" defaultValue={['bold', 'italic']} aria-label="文字样式">
      <ToggleGroupItem value="bold">粗体</ToggleGroupItem>
      <ToggleGroupItem value="italic">斜体</ToggleGroupItem>
      <ToggleGroupItem value="underline">下划线</ToggleGroupItem>
      <ToggleGroupItem value="strike" disabled>
        删除线
      </ToggleGroupItem>
    </ToggleGroup>
  ),
}
