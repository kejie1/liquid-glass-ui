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

const meta = {
  title: 'Navigation/NavigationMenu',
  component: NavigationMenu,
  subcomponents: { NavigationMenuContent, NavigationMenuItem, NavigationMenuLink },
  argTypes: {
    value: { description: '受控的当前打开的项（`NavigationMenuItem` 的 `value`）。' },
    defaultValue: { description: '非受控时的初始值。' },
    onValueChange: { description: '值变化时调用，参数是新的值。' },
    dir: { description: '文字方向：`ltr` 或 `rtl`；不写就继承页面。' },
    orientation: { description: '方向：`horizontal`（默认）或 `vertical`。' },
    asChild: {
      description: '把行为合并到唯一的子元素上，而不是多渲染一层元素（Radix 的 `Slot`）。',
    },
  },
} satisfies Meta
export default meta
type Story = StoryObj

function Demo({
  open,
  cjk = false,
  value,
  end = false,
  narrow = false,
}: {
  open?: boolean
  cjk?: boolean
  value?: string
  end?: boolean
  narrow?: boolean
}) {
  const t = (zh: string, en: string) => (cjk ? zh : en)
  return (
    <div
      style={{
        height: 340,
        width: end ? 780 : 680,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: end ? 'flex-end' : 'flex-start',
      }}
    >
      <NavigationMenu
        aria-label={t('主导航', 'Main')}
        defaultValue={value ?? (open ? 'guides' : undefined)}
      >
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
              <div
                className="lg-navmenu-grid"
                style={narrow ? { gridTemplateColumns: '240px' } : undefined}
              >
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
export const Open: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Demo open />,
}
export const OpenCJK: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Demo open cjk />,
}

/** Opens under its own trigger (the second one here), not under the first. */
export const UnderSecondTrigger: Story = { render: () => <Demo value="design" narrow /> }
/** Near the window's edge the panel is held 12px inside it instead of overflowing. */
export const ClampedAtEdge: Story = { render: () => <Demo value="design" end /> }
