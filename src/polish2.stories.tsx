import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'
import {
  ActionSheet,
  ActionSheetAction,
  ActionSheetContent,
  ActionSheetTrigger,
} from './components/ActionSheet'
import { Avatar } from './components/Avatar'
import { Button } from './components/Button'
import { List, ListItem, ListSection } from './components/List'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from './components/NavigationMenu'
import { PageControl } from './components/PageControl'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from './components/Popover'
import { PreviewCard, PreviewCardContent, PreviewCardTrigger } from './components/PreviewCard'
import { Toggle } from './components/Toggle'
import { BellGlyph, GearGlyph, HeartIcon, MoonGlyph, WifiGlyph } from './stories/icons'

const meta = {
  tags: ['!autodocs'],
  title: 'Overview/Polish 2',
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

const keep = (event: Event) => event.preventDefault()
const noop = () => {}

function Board() {
  return (
    <div className="lg-board" style={{ gridTemplateColumns: 'repeat(2, 420px)' }}>
      <Cell label="Popover tail · seamless">
        <Popover open modal={false}>
          <PopoverTrigger asChild>
            <Button>文字大小</Button>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            onFocusOutside={keep}
            onInteractOutside={keep}
            onOpenAutoFocus={keep}
          >
            <PopoverTitle>Text Size</PopoverTitle>
            <PopoverDescription>拖动滑块调整阅读时的文字大小。</PopoverDescription>
          </PopoverContent>
        </Popover>
        <div style={{ height: 132 }} />
      </Cell>
      <Cell label="Action sheet · anchored (iPad)">
        <ActionSheet open presentation="popover">
          <ActionSheetTrigger asChild>
            <Button>管理照片</Button>
          </ActionSheetTrigger>
          <ActionSheetContent
            align="start"
            title="这张照片将从所有设备上删除。"
            message="它会在“最近删除”中保留 30 天。"
            onInteractOutside={keep}
            onFocusOutside={keep}
          >
            <ActionSheetAction>共享</ActionSheetAction>
            <ActionSheetAction>复制</ActionSheetAction>
            <ActionSheetAction tone="destructive">删除照片</ActionSheetAction>
          </ActionSheetContent>
        </ActionSheet>
        <div style={{ height: 250 }} />
      </Cell>
      <Cell label="List header / footer · labels on glass">
        <List style={{ width: 400 }}>
          <ListSection header="专注模式 Focus" footer="开启后，来自重复来电的电话将不会被静音。">
            <ListItem
              icon={<MoonGlyph />}
              iconColor="#5e5ce6"
              detail="22:00"
              accessory="chevron"
              onClick={noop}
            >
              睡眠
            </ListItem>
            <ListItem
              icon={<BellGlyph />}
              iconColor="#ff3b30"
              subtitle="Allowed from 3 people"
              accessory="chevron"
              onClick={noop}
            >
              Notifications
            </ListItem>
          </ListSection>
        </List>
      </Cell>
      <Cell label="Preview card · secondary text">
        <div style={{ fontSize: 17, color: 'var(--lg-label)' }}>
          本周由{' '}
          <PreviewCard open>
            <PreviewCardTrigger href="#" className="lg-preview-link">
              林晓
            </PreviewCardTrigger>
            <PreviewCardContent align="start" onFocusOutside={keep}>
              <div className="lg-preview-head">
                <Avatar name="林晓" size="lg" />
                <div>
                  <div className="lg-preview-title">林晓</div>
                  <div className="lg-preview-meta">@lin · 旧金山</div>
                </div>
              </div>
              <p className="lg-preview-body">风光摄影师，记录国家公园的日出与星空。</p>
            </PreviewCardContent>
          </PreviewCard>{' '}
          精选
        </div>
        <div style={{ height: 150 }} />
      </Cell>
      <Cell label="Page control · on media">
        <div style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
          <PageControl count={5} defaultValue={1} variant="onMedia" />
          <PageControl count={5} defaultValue={3} variant="onMedia" platter />
          <PageControl count={5} defaultValue={2} />
        </div>
      </Cell>
      <Cell label="Toggle · off state">
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <Toggle>静音</Toggle>
          <Toggle defaultPressed>Wi-Fi</Toggle>
          <Toggle size="icon" aria-label="Favorite">
            <HeartIcon />
          </Toggle>
          <Toggle size="sm">Small</Toggle>
          <Toggle disabled>Disabled</Toggle>
        </div>
      </Cell>
      <Cell label="Navigation menu · under its trigger" wide>
        <NavigationMenu aria-label="主导航" defaultValue="design">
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
                  <NavigationMenuLink href="#" description="Bars, menus, sheets.">
                    Components
                  </NavigationMenuLink>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="#">支持</NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem value="more">
              <NavigationMenuTrigger>更多</NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="lg-navmenu-grid">
                  <NavigationMenuLink href="#" description="Contact the team.">
                    Contact
                  </NavigationMenuLink>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
        <div style={{ height: 170 }} />
      </Cell>
    </div>
  )
}

export const Board_: Story = { name: 'Board', render: () => <Board /> }
