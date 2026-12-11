import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'

const meta = {
  title: 'Controls/Button',
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          'iOS 26 胶囊按钮。`glass` 是默认的折射玻璃，`prominent` 用主题色填充（每个界面一个主操作），`tinted` 是淡色底，`plain` 无背景，`destructive` 用于删除类操作。`loading` 会显示菊花并禁用点击。',
      },
    },
  },
  argTypes: {
    variant: {
      description:
        '按钮样式：`glass` 折射玻璃（默认）、`prominent` 主题色实心、`tinted` 淡色、`plain` 纯文字、`destructive` 危险操作。',
      control: 'select',
      options: ['glass', 'prominent', 'tinted', 'plain', 'destructive'],
    },
    size: {
      description: '尺寸。`icon*` 系列是正方形图标按钮，必须配 `aria-label`。',
      control: 'select',
      options: ['mini', 'sm', 'md', 'lg', 'xl', 'icon', 'icon-sm', 'icon-lg'],
    },
    loading: { description: '显示加载菊花并禁用按钮，宽度保持不变。' },
    disabled: { description: '禁用。' },
    children: { description: '按钮上的文字或图标。' },
  },
  args: { children: 'Continue' },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Glass: Story = {}
export const Prominent: Story = { args: { variant: 'prominent' } }
export const Tinted: Story = { args: { variant: 'tinted', children: 'Tinted' } }
export const Plain: Story = { args: { variant: 'plain', children: 'Plain' } }
export const Destructive: Story = { args: { variant: 'destructive', children: 'Delete' } }
export const Loading: Story = { args: { variant: 'prominent', loading: true } }
export const Disabled: Story = { args: { disabled: true } }

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
      <Button variant="prominent">Continue</Button>
      <Button>Not Now</Button>
      <Button variant="tinted">Tinted</Button>
      <Button variant="plain">Plain</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="prominent" loading>
        Saving
      </Button>
      <Button disabled>Disabled</Button>
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
      <Button size="mini">Mini</Button>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
      <Button size="xl" variant="prominent">
        Extra Large
      </Button>
      <Button size="icon" aria-label="Add">
        +
      </Button>
    </div>
  ),
}
