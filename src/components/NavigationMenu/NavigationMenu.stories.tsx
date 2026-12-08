import type { Meta, StoryObj } from '@storybook/react-vite'
import { BellGlyph, GearGlyph, MoonGlyph, WifiGlyph } from '../../stories/icons'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from './NavigationMenu'

const meta = { title: 'Navigation/NavigationMenu' } satisfies Meta
export default meta
type Story = StoryObj

function Demo({ open, cjk = false }: { open?: boolean; cjk?: boolean }) {
  const t = (zh: string, en: string) => (cjk ? zh : en)
  return (
    <div style={{ height: 340, width: 680 }}>
      <NavigationMenu aria-label={t('主导航', 'Main')} defaultValue={open ? 'guides' : undefined}>
        <NavigationMenuList>
          <NavigationMenuItem value="guides">
            <NavigationMenuTrigger>{t('指南', 'Guides')}</NavigationMenuTrigger>
            <NavigationMenuContent>
              <div className="lg-navmenu-grid">
                <NavigationMenuLink
                  href="#"
                  icon={<WifiGlyph />}
                  description={t('连接与共享网络。', 'Join and share networks.')}
                >
                  {t('无线局域网', 'Wi-Fi')}
                </NavigationMenuLink>
                <NavigationMenuLink
                  href="#"
                  icon={<BellGlyph />}
                  description={t('选择何时打扰你。', 'Choose what can interrupt.')}
                >
                  {t('通知', 'Notifications')}
                </NavigationMenuLink>
                <NavigationMenuLink
                  href="#"
                  icon={<MoonGlyph />}
                  description={t('专注模式与睡眠。', 'Focus and Sleep.')}
                >
                  {t('专注模式', 'Focus')}
                </NavigationMenuLink>
                <NavigationMenuLink
                  href="#"
                  icon={<GearGlyph />}
                  description={t('更新、存储与重置。', 'Updates, storage, reset.')}
                >
                  {t('通用', 'General')}
                </NavigationMenuLink>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem value="design">
            <NavigationMenuTrigger>{t('设计', 'Design')}</NavigationMenuTrigger>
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
            <NavigationMenuLink href="#" active>
              {t('资源', 'Resources')}
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#">{t('支持', 'Support')}</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  )
}

export const Closed: Story = { render: () => <Demo /> }
export const Open: Story = { render: () => <Demo open /> }
export const OpenCJK: Story = { render: () => <Demo open cjk /> }
