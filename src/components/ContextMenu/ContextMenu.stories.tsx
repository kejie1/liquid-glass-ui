import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useRef } from 'react'
import { CopyIcon, HeartIcon, ShareIcon, TrashIcon } from '../../stories/icons'
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from './ContextMenu'

const meta = {
  title: 'Overlays/ContextMenu',
  parameters: {
    docs: {
      description: {
        component:
          '右键菜单（触摸设备上是长按），基于 Radix Context Menu，玻璃菜单样式。支持图标、勾选项、单选项、子菜单和 `destructive` 语气。',
      },
    },
  },
  component: ContextMenu,
  subcomponents: {
    ContextMenuCheckboxItem,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuRadioGroup,
    ContextMenuRadioItem,
    ContextMenuSub,
    ContextMenuSubContent,
    ContextMenuSubTrigger,
    ContextMenuTrigger,
  },
  argTypes: {
    children: { description: '内容。' },
    open: { description: '受控的打开状态，配合 `onOpenChange` 使用。' },
    onOpenChange: { description: '打开状态变化时调用，参数是新的状态。' },
    dir: { description: '文字方向：`ltr` 或 `rtl`；不写就继承页面。' },
    modal: { description: '是否模态：打开时页面其余部分不可交互，焦点被困在里面。' },
  },
} satisfies Meta<typeof ContextMenu>
export default meta
type Story = StoryObj<typeof meta>

function Demo({ open = false, cjk = false }: { open?: boolean; cjk?: boolean }) {
  const target = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!open || !target.current) return
    const rect = target.current.getBoundingClientRect()
    target.current.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        clientX: rect.left + 40,
        clientY: rect.top + rect.height - 30,
      }),
    )
  }, [open])
  return (
    <ContextMenu modal={false}>
      <ContextMenuTrigger ref={target} className="lg-context-demo">
        {cjk ? '右键或长按照片' : 'Right-click or long-press'}
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem icon={<CopyIcon />}>{cjk ? '拷贝' : 'Copy'}</ContextMenuItem>
        <ContextMenuItem icon={<ShareIcon />}>{cjk ? '共享…' : 'Share…'}</ContextMenuItem>
        <ContextMenuItem icon={<HeartIcon />}>{cjk ? '个人收藏' : 'Favorite'}</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem icon={<TrashIcon />} tone="destructive">
          {cjk ? '删除' : 'Delete'}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

export const Default: Story = { render: () => <Demo /> }
export const Open: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Demo open />,
}
export const OpenCJK: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Demo open cjk />,
}
