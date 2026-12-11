import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import {
  CopyIcon,
  EllipsisIcon,
  HeartIcon,
  ShareIcon,
  SortIcon,
  TrashIcon,
} from '../../stories/icons'
import { Button } from '../Button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from './DropdownMenu'

const meta = {
  title: 'Overlays/DropdownMenu',
  parameters: {
    docs: {
      description: {
        component:
          '点击触发器打开的菜单，基于 Radix Dropdown Menu，玻璃菜单样式。支持图标、勾选项、单选项、子菜单和 `destructive` 语气。',
      },
    },
  },
  component: DropdownMenu,
  subcomponents: {
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
  },
  argTypes: {
    children: { description: '内容。' },
    dir: { description: '文字方向：`ltr` 或 `rtl`；不写就继承页面。' },
    open: { description: '受控的打开状态，配合 `onOpenChange` 使用。' },
    defaultOpen: { description: '非受控时的初始打开状态。' },
    onOpenChange: { description: '打开状态变化时调用，参数是新的状态。' },
    modal: { description: '是否模态：打开时页面其余部分不可交互，焦点被困在里面。' },
  },
} satisfies Meta<typeof DropdownMenu>
export default meta
type Story = StoryObj<typeof meta>

function Actions({ open }: { open?: boolean }) {
  return (
    <DropdownMenu defaultOpen={open} modal={false}>
      <DropdownMenuTrigger asChild>
        <Button size="icon" aria-label="More">
          <EllipsisIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem icon={<CopyIcon />} shortcut="⌘C">
          Copy
        </DropdownMenuItem>
        <DropdownMenuItem icon={<ShareIcon />}>Share…</DropdownMenuItem>
        <DropdownMenuItem icon={<HeartIcon />}>Favorite</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<TrashIcon />} tone="destructive">
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SortMenu({ open, cjk = false }: { open?: boolean; cjk?: boolean }) {
  const [sort, setSort] = useState('date')
  const [grouped, setGrouped] = useState(true)
  return (
    <DropdownMenu defaultOpen={open} modal={false}>
      <DropdownMenuTrigger asChild>
        <Button>
          <SortIcon />
          {cjk ? '排序' : 'Sort'}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>{cjk ? '排序方式' : 'Sort By'}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="date">
            {cjk ? '拍摄日期' : 'Date Taken'}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="name">{cjk ? '名称' : 'Name'}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="size">{cjk ? '文件大小' : 'Size'}</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={grouped} onCheckedChange={(v) => setGrouped(v === true)}>
          {cjk ? '按地点分组' : 'Group by Place'}
        </DropdownMenuCheckboxItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>{cjk ? '更多选项' : 'More Options'}</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>{cjk ? '显示隐藏项' : 'Show Hidden'}</DropdownMenuItem>
            <DropdownMenuItem disabled>
              {cjk ? '导出（不可用）' : 'Export (unavailable)'}
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export const Closed: Story = { render: () => <Actions /> }
export const Open: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Actions open />,
}
export const SelectionOpen: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <SortMenu open />,
}
export const SelectionOpenCJK: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <SortMenu open cjk />,
}
