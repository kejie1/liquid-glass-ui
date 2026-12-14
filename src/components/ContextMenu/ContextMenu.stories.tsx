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
