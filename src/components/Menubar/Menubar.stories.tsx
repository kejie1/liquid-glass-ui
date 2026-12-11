import type { Meta, StoryObj } from '@storybook/react-vite'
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
  argTypes: {
    value: {
      description: '受控的当前打开的菜单（`MenubarMenu` 的 `value`），空字符串表示都关着。',
    },
    defaultValue: { description: '非受控时的初始打开菜单。' },
    onValueChange: { description: '打开的菜单变化时调用。' },
    loop: { description: '方向键走到末尾时是否回到开头。' },
    dir: { description: '文字方向：`ltr` 或 `rtl`；不写就继承页面。' },
    asChild: {
      description: '把行为合并到唯一的子元素上，而不是多渲染一层元素（Radix 的 `Slot`）。',
    },
  },
} satisfies Meta
export default meta
type Story = StoryObj

function Demo({ open, cjk = false }: { open?: boolean; cjk?: boolean }) {
  const t = (zh: string, en: string) => (cjk ? zh : en)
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
            <MenubarCheckboxItem checked>{t('边栏', 'Sidebar')}</MenubarCheckboxItem>
            <MenubarCheckboxItem>{t('标尺', 'Ruler')}</MenubarCheckboxItem>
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
