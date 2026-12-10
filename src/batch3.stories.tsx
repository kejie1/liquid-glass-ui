import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'
import {
  AirplaneGlyph,
  BellGlyph,
  CopyIcon,
  EllipsisIcon,
  GearGlyph,
  MoonGlyph,
  PlusIcon,
  ShareIcon,
  TrashIcon,
  WifiGlyph,
} from './stories/icons'
import { Avatar } from './components/Avatar'
import { Button } from './components/Button'
import { List, ListItem, ListSection } from './components/List'
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from './components/Menubar'
import {
  NavigationBar,
  NavigationBarBackButton,
  NavigationBarButton,
  NavigationBarButtonGroup,
  NavigationBarGroupButton,
} from './components/NavigationBar'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from './components/NavigationMenu'
import { PageControl } from './components/PageControl'
import { PreviewCard, PreviewCardContent, PreviewCardTrigger } from './components/PreviewCard'
import { ScrollArea } from './components/ScrollArea'
import { SearchField } from './components/SearchField'
import { Switch } from './components/Switch'

const meta = {
  tags: ['!autodocs'],
  title: 'Overview/Navigation & Lists',
  parameters: { layout: 'centered' },
} satisfies Meta
export default meta
type Story = StoryObj

function Cell({
  label,
  children,
  wide = false,
}: {
  label: string
  children: ReactNode
  wide?: boolean
}) {
  return (
    <section className="lg-board-cell" style={wide ? { gridColumn: '1 / -1' } : undefined}>
      <div className="lg-board-label">{label}</div>
      {children}
    </section>
  )
}

const noop = () => {}
const places = [
  '优胜美地',
  'Zion',
  '黄山',
  'Banff',
  'Kyoto',
  '九寨沟',
  'Patagonia',
  'Iceland',
  '张家界',
  'Dolomites',
]

function Board() {
  return (
    <div className="lg-board" style={{ gridTemplateColumns: 'repeat(2, 420px)' }}>
      <Cell label="Navigation bar · large title">
        <NavigationBar
          style={{ width: 402 }}
          title="照片"
          subtitle="12,480 项"
          titleDisplay="large"
          leading={
            <NavigationBarButton aria-label="Share">
              <ShareIcon />
            </NavigationBarButton>
          }
          trailing={
            <NavigationBarButtonGroup aria-label="Actions">
              <NavigationBarGroupButton aria-label="Add">
                <PlusIcon />
              </NavigationBarGroupButton>
              <NavigationBarGroupButton aria-label="More">
                <EllipsisIcon />
              </NavigationBarGroupButton>
            </NavigationBarButtonGroup>
          }
        >
          <SearchField aria-label="搜索" placeholder="搜索照片" />
        </NavigationBar>
      </Cell>
      <Cell label="Navigation bar · inline">
        <NavigationBar
          style={{ width: 402 }}
          title="无线局域网"
          leading={<NavigationBarBackButton label="设置" />}
          trailing={<NavigationBarButton prominent>完成</NavigationBarButton>}
        />
        <NavigationBar
          style={{ width: 402 }}
          title="Notes"
          subtitle="Edited just now"
          leading={<NavigationBarBackButton />}
          trailing={
            <NavigationBarButton aria-label="Share">
              <ShareIcon />
            </NavigationBarButton>
          }
        />
      </Cell>
      <Cell label="List · inset grouped">
        <List style={{ width: 402 }}>
          <ListSection>
            <ListItem
              icon={<AirplaneGlyph />}
              iconColor="#ff9500"
              accessory={<Switch aria-label="飞行模式" />}
            >
              飞行模式
            </ListItem>
            <ListItem icon={<WifiGlyph />} detail="Home-5G" accessory="chevron" onClick={noop}>
              无线局域网
            </ListItem>
            <ListItem icon={<BellGlyph />} iconColor="#ff3b30" accessory="chevron" onClick={noop}>
              Notifications
            </ListItem>
            <ListItem
              icon={<MoonGlyph />}
              iconColor="#5e5ce6"
              detail="22:00"
              accessory="chevron"
              onClick={noop}
            >
              专注模式
            </ListItem>
          </ListSection>
          <ListSection header="Appearance" footer="Automatic follows sunrise and sunset.">
            <ListItem accessory="check" onClick={noop}>
              Automatic
            </ListItem>
            <ListItem onClick={noop}>浅色</ListItem>
            <ListItem
              subtitle="iOS 26.2 · 已是最新"
              icon={<GearGlyph />}
              iconColor="#8e8e93"
              accessory="chevron"
              onClick={noop}
            >
              软件更新
            </ListItem>
          </ListSection>
        </List>
      </Cell>
      <Cell label="Page control · Scroll area">
        <PageControl count={5} defaultValue={1} />
        <PageControl count={6} defaultValue={3} platter />
        <ScrollArea type="always" className="lg-standard" style={{ width: 300, height: 196 }}>
          <div style={{ padding: '4px 20px' }}>
            {places.map((place) => (
              <div key={place} className="lg-list-row-demo" style={{ padding: 0, minHeight: 44 }}>
                {place}
              </div>
            ))}
          </div>
        </ScrollArea>
        <ScrollArea orientation="horizontal" type="always" style={{ width: 380 }}>
          <div style={{ display: 'flex', gap: 8, padding: '2px 0 14px' }}>
            {places.map((place) => (
              <div key={place} className="lg-scroll-demo-chip">
                {place}
              </div>
            ))}
          </div>
        </ScrollArea>
      </Cell>
      <Cell label="Menubar (open)">
        <Menubar defaultValue="edit">
          <MenubarMenu value="file">
            <MenubarTrigger>文件</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>新建</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu value="edit">
            <MenubarTrigger>编辑</MenubarTrigger>
            <MenubarContent>
              <MenubarItem shortcut="⌘Z">撤销</MenubarItem>
              <MenubarItem shortcut="⌘C" icon={<CopyIcon />}>
                拷贝
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem tone="destructive" icon={<TrashIcon />}>
                删除
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu value="view">
            <MenubarTrigger>View</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>Sidebar</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu value="window">
            <MenubarTrigger>Window</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>Minimize</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <div style={{ height: 200 }} />
      </Cell>
      <Cell label="Preview card (open)">
        <div style={{ fontSize: 17, color: 'var(--lg-label)' }}>
          本周由{' '}
          <PreviewCard open>
            <PreviewCardTrigger href="#" className="lg-preview-link">
              林晓
            </PreviewCardTrigger>
            <PreviewCardContent align="start" onFocusOutside={(event) => event.preventDefault()}>
              <div className="lg-preview-head">
                <Avatar name="林晓" size="lg" />
                <div>
                  <div className="lg-preview-title">林晓</div>
                  <div className="lg-preview-meta">@lin · 旧金山</div>
                </div>
              </div>
              <p className="lg-preview-body">风光摄影师，记录国家公园的日出与星空。</p>
              <div className="lg-preview-actions">
                <Button variant="prominent" size="sm">
                  关注
                </Button>
              </div>
            </PreviewCardContent>
          </PreviewCard>{' '}
          精选
        </div>
        <div style={{ height: 200 }} />
      </Cell>
      <Cell label="Navigation menu (open)" wide>
        <NavigationMenu aria-label="主导航" defaultValue="guides">
          <NavigationMenuList>
            <NavigationMenuItem value="guides">
              <NavigationMenuTrigger>指南</NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="lg-navmenu-grid">
                  <NavigationMenuLink href="#" icon={<WifiGlyph />} description="连接与共享网络。">
                    无线局域网
                  </NavigationMenuLink>
                  <NavigationMenuLink
                    href="#"
                    icon={<BellGlyph />}
                    description="Choose what can interrupt."
                  >
                    Notifications
                  </NavigationMenuLink>
                  <NavigationMenuLink href="#" icon={<MoonGlyph />} description="专注模式与睡眠。">
                    专注模式
                  </NavigationMenuLink>
                  <NavigationMenuLink
                    href="#"
                    icon={<GearGlyph />}
                    description="Updates, storage, reset."
                  >
                    General
                  </NavigationMenuLink>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem value="design">
              <NavigationMenuTrigger>Design</NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="lg-navmenu-grid">
                  <NavigationMenuLink href="#" description="Materials, color, type.">
                    Foundations
                  </NavigationMenuLink>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="#" active>
                资源
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="#">Support</NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
        <div style={{ height: 190 }} />
      </Cell>
    </div>
  )
}

export const Board_: Story = { name: 'Board', render: () => <Board /> }
