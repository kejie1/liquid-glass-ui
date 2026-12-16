'use client'
/**
 * The landing page: the library's own glass on a wallpaper. Everything on it is a live
 * component from the package (src/), the same code the docs pages document.
 */
import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import { ThemeProvider } from '@lg/theme'
import { LiquiBackdrop } from '@lg/vendor/liqui/backdrop'
import { TooltipProvider } from '@lg/components/Tooltip'
import { Avatar } from '@lg/components/Avatar'
import { Badge } from '@lg/components/Badge'
import { Button, buttonVariants } from '@lg/components/Button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@lg/components/Card'
import { Calendar } from '@lg/components/DatePicker'
import { GlassSurface } from '@lg/components/GlassSurface'
import { List, ListItem, ListSection } from '@lg/components/List'
import { Meter } from '@lg/components/Meter'
import { Progress } from '@lg/components/Progress'
import { SearchField } from '@lg/components/SearchField'
import { Slider } from '@lg/components/Slider'
import { Stepper } from '@lg/components/Stepper'
import { Switch } from '@lg/components/Switch'
import { TabBar, TabBarItem } from '@lg/components/TabBar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@lg/components/Tabs'
import { Toolbar, ToolbarButton, ToolbarSeparator } from '@lg/components/Toolbar'
import {
  AirplaneGlyph,
  BellGlyph,
  HeartIcon,
  MoonGlyph,
  PlusIcon,
  ShareIcon,
  WifiGlyph,
} from '@lg/stories/icons'
import { GITHUB, NPM, STORYBOOK } from '@/lib/site'
import { LanguageSelect, SearchTriggerFull, ThemeSwitch, useMounted } from './chrome'
import { Logo } from './logo'

type Lang = 'en' | 'zh'

const WORDS = {
  en: {
    nav: { docs: 'Docs', components: 'Components', storybook: 'Storybook' },
    eyebrow: 'React · Radix UI · v0.7',
    title: ['Apple’s Liquid Glass,', 'for React.'],
    lead: 'Buttons, tab bars, sheets, menus, forms and date pickers that bend the light behind them, like iOS 26 and macOS Tahoe. Built on Radix UI primitives, compatible with the shadcn CLI and registry.',
    start: 'Get started',
    browse: 'Browse components',
    install: 'Install',
    copy: 'Copy',
    copied: 'Copied',
    recommended: 'Recommended',
    liveTitle: 'Everything here is live',
    liveText:
      'Drag the slider, flip the switches, pick a day. These are the components from the package, refracting this wallpaper.',
    featuresTitle: 'Made like the system controls',
    features: [
      [
        'Real refraction',
        'On Chromium an SVG displacement map bends the backdrop like a lens. Safari and Firefox get frosted glass with the same shapes and highlights.',
      ],
      [
        'One accent colour',
        'Set --lg-accent or pick one of 13 Apple presets; hover, pressed, tinted fills, focus rings and dark mode are derived.',
      ],
      [
        'Accessible by default',
        'Radix keyboard and screen-reader behaviour, plus Reduce Transparency, Increase Contrast and Reduce Motion styles.',
      ],
      [
        'Performance modes',
        'glass="auto | full | lite | off" draws less glass on phones and low-end devices.',
      ],
      [
        'No Tailwind required',
        'One CSS file with lg-* classes. It does not reset your page or fight your utilities.',
      ],
      [
        'Your way to install',
        'npm, our CLI, the shadcn CLI registry or a manual copy: the same components, owned your way.',
      ],
    ],
    footer: 'MIT licensed.',
    sections: 'Sections',
    home: 'Home',
    search: 'Search',
    library: 'Library',
  },
  zh: {
    nav: { docs: '文档', components: '组件', storybook: 'Storybook' },
    eyebrow: 'React · Radix UI · v0.7',
    title: ['Apple 的液态玻璃，', '现在用于 React。'],
    lead: '按钮、标签栏、底部面板、菜单、表单和日期选择器，像 iOS 26 和 macOS Tahoe 一样折射背后的内容。基于 Radix UI 原语构建，兼容 shadcn CLI 和 registry。',
    start: '快速开始',
    browse: '浏览组件',
    install: '安装',
    copy: '复制',
    copied: '已复制',
    recommended: '推荐',
    liveTitle: '这里的一切都是真的',
    liveText: '拖动滑块、打开开关、选一个日期。这些就是包里的组件，正在折射这张壁纸。',
    featuresTitle: '按系统控件的标准打造',
    features: [
      [
        '真实折射',
        '在 Chromium 上用 SVG 位移贴图像透镜一样折射背景；Safari 和 Firefox 回退为磨砂玻璃，形状和高光保持一致。',
      ],
      [
        '一个主题色',
        '设置 --lg-accent 或选择 13 种 Apple 预设色，悬停、按下、浅色填充、焦点环和暗色模式都会自动推导。',
      ],
      ['默认无障碍', 'Radix 的键盘和读屏行为，并适配降低透明度、增强对比度和减弱动态效果。'],
      ['性能模式', 'glass="auto | full | lite | off"，在手机和低端设备上少画一些玻璃。'],
      ['不依赖 Tailwind', '只有一个 CSS 文件和 lg-* 类名，不重置页面，也不覆盖你的工具类。'],
      ['安装方式随你选', 'npm、我们的 CLI、兼容 shadcn CLI 的 registry 或手动复制，组件完全一样。'],
    ],
    footer: 'MIT 许可。',
    sections: '分区',
    home: '首页',
    search: '搜索',
    library: '资料库',
  },
} as const

const INSTALL = [
  ['npm', 'npm i liquid-glass-elements'],
  ['pnpm', 'pnpm add liquid-glass-elements'],
  ['yarn', 'yarn add liquid-glass-elements'],
  ['bun', 'bun add liquid-glass-elements'],
] as const

function TabIcon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  )
}

const noop = () => {}

function Install({ w }: { w: (typeof WORDS)[Lang] }) {
  const [tool, setTool] = useState<string>('npm')
  const [copied, setCopied] = useState(false)
  const command = INSTALL.find(([t]) => t === tool)?.[1] ?? INSTALL[0][1]
  return (
    <GlassSurface radius="card" material="regular" className="site-install">
      <Tabs value={tool} onValueChange={setTool}>
        <div className="site-install-head">
          <TabsList aria-label={w.install}>
            {INSTALL.map(([t]) => (
              <TabsTrigger key={t} value={t}>
                {t}
              </TabsTrigger>
            ))}
          </TabsList>
          {tool === 'npm' ? <span className="site-install-note">{w.recommended}</span> : null}
        </div>
        {INSTALL.map(([t, cmd]) => (
          <TabsContent key={t} value={t} className="site-install-body">
            <code>
              <span aria-hidden="true" className="site-install-prompt">
                $
              </span>{' '}
              {cmd}
            </code>
            <Button
              size="sm"
              variant="tinted"
              onClick={() => {
                void navigator.clipboard?.writeText(command).then(() => {
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1600)
                })
              }}
            >
              {copied ? w.copied : w.copy}
            </Button>
          </TabsContent>
        ))}
      </Tabs>
    </GlassSurface>
  )
}

function Showcase({ w, lang }: { w: (typeof WORDS)[Lang]; lang: Lang }) {
  const zh = lang === 'zh'
  return (
    <div className="site-showcase">
      <div className="site-showcase-col">
        <GlassSurface radius="card" className="site-calendar">
          <Calendar
            aria-label={zh ? '日期' : 'Date'}
            today="2026-12-11"
            defaultValue="2026-12-18"
            locale={zh ? 'zh-CN' : 'en-US'}
          />
        </GlassSurface>
        <Card>
          <CardContent>
            <Meter
              label="iCloud"
              value={38}
              max={50}
              valueText={zh ? '已用 38 GB，共 50 GB' : '38 GB of 50 GB'}
            />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="site-row">
              <span className="site-strong">{zh ? '人数' : 'Guests'}</span>
              <Stepper aria-label={zh ? '人数' : 'Guests'} defaultValue={2} min={0} max={8} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="site-showcase-col site-showcase-mid">
        <Toolbar aria-label={zh ? '操作' : 'Actions'}>
          <ToolbarButton aria-label={zh ? '分享' : 'Share'}>
            <ShareIcon />
          </ToolbarButton>
          <ToolbarButton aria-label={zh ? '收藏' : 'Favourite'}>
            <HeartIcon />
          </ToolbarButton>
          <ToolbarSeparator />
          <ToolbarButton aria-label={zh ? '添加' : 'Add'}>
            <PlusIcon />
          </ToolbarButton>
        </Toolbar>
        <Card className="site-hero-card">
          <CardHeader>
            <CardTitle>Half Dome</CardTitle>
            <CardDescription>
              {zh
                ? '玻璃会折射背后的内容，就像小组件浮在照片上。'
                : 'Glass that refracts what is behind it, the way a widget sits over a photo.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="site-badges">
              <Badge variant="accent">{zh ? '19 公里' : '12 miles'}</Badge>
              <Badge variant="success">{zh ? '开放' : 'Open'}</Badge>
              <Badge>{zh ? '中等' : 'Moderate'}</Badge>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="prominent">{zh ? '出发' : 'Start'}</Button>
            <Button variant="glass">{zh ? '保存' : 'Save'}</Button>
            <Button variant="plain">{zh ? '详情' : 'Details'}</Button>
          </CardFooter>
        </Card>
        <Tabs defaultValue="week">
          <TabsList aria-label={zh ? '范围' : 'Range'}>
            <TabsTrigger value="day">{zh ? '日' : 'Day'}</TabsTrigger>
            <TabsTrigger value="week">{zh ? '周' : 'Week'}</TabsTrigger>
            <TabsTrigger value="month">{zh ? '月' : 'Month'}</TabsTrigger>
          </TabsList>
          <TabsContent value="day" />
          <TabsContent value="week" />
          <TabsContent value="month" />
        </Tabs>
        <div className="site-slider">
          <Slider aria-label={zh ? '亮度' : 'Brightness'} defaultValue={[64]} />
        </div>
        <TabBar aria-label={w.sections} defaultValue="home">
          <TabBarItem
            value="home"
            label={w.home}
            icon={<TabIcon d="M4 11l8-6.5 8 6.5M6 10v9h12v-9" />}
          />
          <TabBarItem
            value="search"
            label={w.search}
            icon={<TabIcon d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4" />}
          />
          <TabBarItem
            value="library"
            label={w.library}
            icon={<TabIcon d="M5 4v16M10 4v16M15 5l4 15" />}
          />
        </TabBar>
      </div>

      <div className="site-showcase-col">
        <SearchField aria-label={w.search} placeholder={w.search} />
        <List aria-label={zh ? '设置' : 'Settings'}>
          <ListSection>
            <ListItem
              icon={<AirplaneGlyph />}
              iconColor="#ff9500"
              accessory={<Switch aria-label={zh ? '飞行模式' : 'Airplane Mode'} />}
            >
              {zh ? '飞行模式' : 'Airplane Mode'}
            </ListItem>
            <ListItem icon={<WifiGlyph />} detail="Home-5G" accessory="chevron" onClick={noop}>
              Wi-Fi
            </ListItem>
            <ListItem icon={<BellGlyph />} iconColor="#ff3b30" accessory="chevron" onClick={noop}>
              {zh ? '通知' : 'Notifications'}
            </ListItem>
            <ListItem
              icon={<MoonGlyph />}
              iconColor="#5856d6"
              accessory={<Switch aria-label={zh ? '专注模式' : 'Focus'} defaultChecked />}
            >
              {zh ? '专注模式' : 'Focus'}
            </ListItem>
          </ListSection>
        </List>
        <Card>
          <CardContent>
            <div className="site-row">
              <Avatar name="Jony Appleseed" size="lg" />
              <div className="site-grow">
                <div className="site-strong">Jony Appleseed</div>
                <div className="site-muted">{zh ? '设计 · 库比蒂诺' : 'Design · Cupertino'}</div>
              </div>
              <Button size="icon-sm" variant="tinted" aria-label={zh ? '添加好友' : 'Add friend'}>
                <PlusIcon />
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Progress label={zh ? '正在下载地图' : 'Downloading maps'} value={64} showValue />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function NavLink({
  href,
  children,
  external,
}: {
  href: string
  children: ReactNode
  external?: boolean
}) {
  if (external)
    return (
      <a className="site-home-link" href={href} target="_blank" rel="noreferrer noopener">
        {children}
      </a>
    )
  return (
    <Link className="site-home-link" href={href}>
      {children}
    </Link>
  )
}

export function Landing({ lang }: { lang: Lang }) {
  const w = WORDS[lang]
  const { resolvedTheme } = useTheme()
  const mounted = useMounted()
  const dark = mounted && resolvedTheme === 'dark'
  return (
    <ThemeProvider theme={dark ? 'dark' : 'light'} glass="auto">
      <TooltipProvider>
        <LiquiBackdrop
          className="site-home"
          backdrop={
            <div className="site-home-wallpaper" aria-hidden="true">
              <i className="site-orb" />
              <i className="site-orb" />
              <i className="site-orb" />
              <i className="site-orb" />
              <i className="site-orb" />
              <i className="site-orb" />
              <i className="site-orb" />
            </div>
          }
        >
          <a className="site-skip" href="#main">
            {lang === 'zh' ? '跳到正文' : 'Skip to content'}
          </a>
          <header className="site-home-header">
            <GlassSurface
              radius="pill"
              material="regular"
              elevation="raised"
              specular="edge"
              className="site-home-bar"
            >
              <Link href={`/${lang}`} className="site-home-logo" aria-label="Liquid Glass UI">
                <Logo />
              </Link>
              <nav aria-label={lang === 'zh' ? '主导航' : 'Main'} className="site-home-links">
                <NavLink href={`/${lang}/docs`}>{w.nav.docs}</NavLink>
                <NavLink href={`/${lang}/docs/components/button`}>{w.nav.components}</NavLink>
                <NavLink href={STORYBOOK} external>
                  {w.nav.storybook}
                </NavLink>
                <NavLink href={GITHUB} external>
                  GitHub
                </NavLink>
              </nav>
              <div className="site-home-tools">
                <SearchTriggerFull className="site-home-search" />
                <LanguageSelect />
                <ThemeSwitch />
              </div>
            </GlassSurface>
          </header>

          <main id="main" className="site-home-main">
            <section className="site-hero" aria-labelledby="site-hero-title">
              <p className="site-eyebrow">{w.eyebrow}</p>
              <h1 id="site-hero-title" className="site-hero-title">
                {w.title[0]}
                <br />
                {w.title[1]}
              </h1>
              <p className="site-hero-lead">{w.lead}</p>
              <div className="site-hero-cta">
                <Link
                  href={`/${lang}/docs/installation`}
                  className={buttonVariants({ variant: 'prominent', size: 'lg' })}
                >
                  {w.start}
                </Link>
                <GlassSurface
                  as={Link}
                  {...({ href: `/${lang}/docs/components/button` } as Record<string, string>)}
                  radius="pill"
                  material="regular"
                  elevation="raised"
                  interactive
                  className={buttonVariants({ variant: 'glass', size: 'lg' })}
                >
                  {w.browse}
                </GlassSurface>
              </div>
              <Install w={w} />
            </section>

            <section className="site-live" aria-labelledby="site-live-title">
              <div className="site-section-head">
                <h2 id="site-live-title">{w.liveTitle}</h2>
                <p>{w.liveText}</p>
              </div>
              <Showcase w={w} lang={lang} />
            </section>

            <section className="site-features" aria-labelledby="site-features-title">
              <div className="site-section-head">
                <h2 id="site-features-title">{w.featuresTitle}</h2>
              </div>
              <div className="site-feature-grid">
                {w.features.map(([title, text]) => (
                  <Card key={title}>
                    <CardHeader>
                      <CardTitle>{title}</CardTitle>
                      <CardDescription>{text}</CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </section>
          </main>

          <footer className="site-home-footer">
            <span>Liquid Glass UI · {w.footer}</span>
            <span className="site-home-footer-links">
              <a href={GITHUB}>GitHub</a>
              <a href={NPM}>npm</a>
              <a href={STORYBOOK}>Storybook</a>
            </span>
          </footer>
        </LiquiBackdrop>
      </TooltipProvider>
    </ThemeProvider>
  )
}
