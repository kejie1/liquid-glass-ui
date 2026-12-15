import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { CopyIcon, ShareIcon, TrashIcon } from '../../stories/icons'
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from './Menubar'

const meta = {
  title: 'Navigation/Menubar',
  component: Menubar,
  subcomponents: {
    MenubarCheckboxItem,
    MenubarContent,
    MenubarItem,
    MenubarMenu,
    MenubarRadioGroup,
    MenubarRadioItem,
    MenubarSub,
    MenubarSubContent,
    MenubarSubTrigger,
  },
} satisfies Meta
export default meta
type Story = StoryObj

function Demo({ open, cjk = false }: { open?: boolean; cjk?: boolean }) {
  const t = (zh: string, en: string) => (cjk ? zh : en)
  const [sidebar, setSidebar] = useState(true)
  const [ruler, setRuler] = useState(false)
  return (
    <div style={{ height: 320, width: 560 }}>
      <Menubar defaultValue={open ? 'edit' : undefined}>
        <MenubarMenu value="file">
          <MenubarTrigger>{t('文件', 'File')}</MenubarTrigger>
          <MenubarContent>
            <MenubarItem shortcut="⌘N">{t('新建', 'New')}</MenubarItem>
            <MenubarItem shortcut="⌘O">{t('打开…', 'Open…')}</MenubarItem>
            <MenubarSeparator />
            <MenubarItem icon={<ShareIcon />}>{t('共享', 'Share')}</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu value="edit">
          <MenubarTrigger>{t('编辑', 'Edit')}</MenubarTrigger>
          <MenubarContent>
            <MenubarItem shortcut="⌘Z">{t('撤销', 'Undo')}</MenubarItem>
            <MenubarItem shortcut="⌘C" icon={<CopyIcon />}>
              {t('拷贝', 'Copy')}
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem tone="destructive" icon={<TrashIcon />}>
              {t('删除', 'Delete')}
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu value="view">
          <MenubarTrigger>{t('显示', 'View')}</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem checked={sidebar} onCheckedChange={(v) => setSidebar(v === true)}>
              {t('边栏', 'Sidebar')}
            </MenubarCheckboxItem>
            <MenubarCheckboxItem checked={ruler} onCheckedChange={(v) => setRuler(v === true)}>
              {t('标尺', 'Ruler')}
            </MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu value="window">
          <MenubarTrigger disabled>{t('窗口', 'Window')}</MenubarTrigger>
        </MenubarMenu>
      </Menubar>
    </div>
  )
}

export const Closed: Story = { render: () => <Demo /> }
export const Open: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Demo open />,
}
export const OpenCJK: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Demo open cjk />,
}
