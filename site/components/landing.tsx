'use client'
/**
 * The landing page: the library's own glass on a drifting wallpaper. Everything on it is a live
 * component from the package (src/), the same code the docs pages document.
 *
 * Layout: a split hero (copy, actions and install on the left, a live glass card on the right),
 * a bento grid of component groups, a features grid and a footer. Section spacing and gutters
 * sit on an 8 px rhythm (see app/site.css). The bento tiles are plain translucent panels, not
 * glass, so the components inside them refract the wallpaper and the page stays near 20 glass
 * surfaces.
 */
import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import { ThemeProvider } from '@lg/theme'
import { LiquiBackdrop } from '@lg/vendor/liqui/backdrop'
import { TooltipProvider } from '@lg/components/Tooltip'
import { Avatar } from '@lg/components/Avatar'
import { Button, buttonVariants } from '@lg/components/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@lg/components/Card'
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

/* The headline: the key phrase gets the slow orb-palette gradient (.site-hl in site.css). */
const TITLES: Record<Lang, ReactNode> = {
  zh: (
    <>
      用 React 做出
      <br />
      <em className="site-hl">液态玻璃</em>
      般的界面
    </>
  ),
  en: (
    <>
      Build React interfaces
      <br />
      in <em className="site-hl">Liquid Glass</em>.
    </>
  ),
}

const WORDS = {
  en: {
    nav: { docs: 'Docs', components: 'Components', storybook: 'Storybook', main: 'Main' },
    skip: 'Skip to content',
    eyebrow: 'React · Radix UI · v0.7',
    lead: 'Buttons, toolbars, tab bars, sheets, menus, forms and date pickers that bend the light behind them, like iOS 26 and macOS Tahoe. Built on Radix UI primitives, compatible with the shadcn CLI and registry.',
    start: 'Get started',
    browse: 'Browse components',
    install: 'Package manager',
    copy: 'Copy',
    copied: 'Copied',
    recommended: 'Recommended',
    hero: {
      title: 'Half Dome',
      text: 'Glass that bends the light behind it.',
      offline: 'Offline maps',
      distance: 'Distance',
      miles: (n: number) => n + ' miles',
      range: 'Range',
      day: 'Day',
      week: 'Week',
      month: 'Month',
      actions: 'Actions',
      share: 'Share',
      favourite: 'Favourite',
      add: 'Add',
    },
    liveTitle: 'Everything here is live',
    liveText:
      'Pick a day, flip a switch, drag a slider. These are the components from the package, refracting this wallpaper.',
    tiles: {
      calendar: ['Date picker', 'Calendar grid with today and disabled days.'],
      bars: ['Search and tab bars', 'A search field and a floating tab bar.'],
      list: ['Lists', 'Grouped rows with icons, details and switches.'],
      meters: ['Meter and progress', 'Storage and downloads, at a glance.'],
      people: ['Avatars', 'Initials avatars with tinted actions.'],
      buttons: ['Buttons', 'Prominent, glass, tinted and plain.'],
    },
    featuresTitle: 'Made like the system controls',
    featuresText: 'The details Apple puts into iOS and macOS, in components you own.',
    features: [
      ['Real refraction', 'An SVG lens on Chromium; matching frosted glass in Safari and Firefox.'],
      ['One accent colour', 'Set --lg-accent or a preset; hover, pressed, focus and dark follow.'],
      ['Accessible', 'Radix keyboard and screen-reader support, plus Reduce Transparency.'],
      ['Performance modes', 'glass="auto" draws less glass on phones and low-end devices.'],
      ['No Tailwind required', 'One CSS file of lg-* classes that never resets your page.'],
      ['Install your way', 'npm, our CLI, the shadcn registry or a copy of the source.'],
    ],
    footer: {
      tagline: 'Apple Liquid Glass components for React.',
      docs: 'Docs',
      intro: 'Introduction',
      installation: 'Installation',
      components: 'Components',
      resources: 'Resources',
      changelog: 'Changelog',
      license: 'MIT licensed. Not affiliated with Apple.',
    },
    sections: 'Sections',
    home: 'Home',
    search: 'Search',
    library: 'Library',
    settings: 'Settings',
    airplane: 'Airplane Mode',
    notifications: 'Notifications',
    focus: 'Focus',
    date: 'Date',
    storage: '38 GB of 50 GB',
    maps: 'Downloading maps',
    guests: 'Guests',
    design: 'Design · Cupertino',
    engineering: 'Engineering · Shanghai',
    addFriend: 'Add friend',
    buttons: ['Continue', 'Save', 'Tinted', 'Details'],
  },
  zh: {
    nav: { docs: '文档', components: '组件', storybook: 'Storybook', main: '主导航' },
    skip: '跳到正文',
    eyebrow: 'React · Radix UI · v0.7',
    lead: '按钮、工具栏、标签栏、底部面板、菜单、表单和日期选择器，都能像 iOS 26 与 macOS Tahoe 那样折射身后的画面。基于 Radix UI 原语构建，兼容 shadcn CLI 和 registry。',
    start: '快速开始',
    browse: '浏览组件',
    install: '包管理器',
    copy: '复制',
    copied: '已复制',
    recommended: '推荐',
    hero: {
      title: '半穹顶',
      text: '会折射背后光线的玻璃。',
      offline: '离线地图',
      distance: '距离',
      miles: (n: number) => n + ' 公里',
      range: '范围',
      day: '日',
      week: '周',
      month: '月',
      actions: '操作',
      share: '分享',
      favourite: '收藏',
      add: '添加',
    },
    liveTitle: '这里的一切都是真的',
    liveText: '选一个日期、打开开关、拖动滑块。这些就是包里的组件，正在折射这张壁纸。',
    tiles: {
      calendar: ['日期选择', '带今天标记和禁用日期的日历。'],
      bars: ['搜索栏和标签栏', '悬浮的搜索框和底部标签栏。'],
      list: ['列表', '带图标、详情和开关的分组行。'],
      meters: ['计量和进度', '存储和下载，一眼看清。'],
      people: ['头像', '首字母头像和浅色操作按钮。'],
      buttons: ['按钮', '醒目、玻璃、浅色和纯文本。'],
    },
    featuresTitle: '按系统控件的标准打造',
    featuresText: 'Apple 在 iOS 和 macOS 里的细节，做进你自己掌控的组件。',
    features: [
      ['真实折射', 'Chromium 上是 SVG 透镜；Safari 和 Firefox 回退为一致的磨砂玻璃。'],
      ['一个主题色', '设置 --lg-accent 或预设色，悬停、按下、焦点和暗色自动跟随。'],
      ['默认无障碍', 'Radix 的键盘和读屏支持，并适配降低透明度和减弱动态效果。'],
      ['性能模式', 'glass="auto" 在手机和低端设备上少画一些玻璃。'],
      ['不依赖 Tailwind', '一个 lg-* 类名的 CSS 文件，从不重置你的页面。'],
      ['安装方式随你选', 'npm、我们的 CLI、shadcn registry，或直接复制源码。'],
    ],
    footer: {
      tagline: 'React 的 Apple 液态玻璃组件库。',
      docs: '文档',
      intro: '介绍',
      installation: '安装',
      components: '组件',
      resources: '资源',
      changelog: '更新日志',
      license: 'MIT 许可。与 Apple 无关。',
    },
    sections: '分区',
    home: '首页',
    search: '搜索',
    library: '资料库',
    settings: '设置',
    airplane: '飞行模式',
    notifications: '通知',
    focus: '专注模式',
    date: '日期',
    storage: '已用 38 GB，共 50 GB',
    maps: '正在下载地图',
    guests: '人数',
    design: '设计 · 库比蒂诺',
    engineering: '工程 · 上海',
    addFriend: '添加好友',
    buttons: ['继续', '保存', '浅色', '详情'],
  },
}
type Words = (typeof WORDS)['en'] | (typeof WORDS)['zh']

const INSTALL = [
  ['npm', 'npm i liquid-glass-elements'],
  ['pnpm', 'pnpm add liquid-glass-elements'],
  ['yarn', 'yarn add liquid-glass-elements'],
  ['bun', 'bun add liquid-glass-elements'],
] as const

function Glyph({ d, size = 24 }: { d: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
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

/* Feature icons (24px line glyphs), in the order of WORDS.features. */
const FEATURE_ICONS = [
  'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-5 9a5 5 0 0 1 5-5',
  'M12 3a9 9 0 0 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3A4.7 4.7 0 0 0 22 9.7C22 5.9 17.5 3 12 3ZM7.5 12a1 1 0 1 0 0-2M10 7.5a1 1 0 1 0 0-2M15 7.5a1 1 0 1 0 0-2',
  'M12 4.5a1.5 1.5 0 1 0 0-3M5 7l7 1.5L19 7M12 8.5V14m0 0-3 7m3-7 3 7',
  'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
  'M4 6h16M4 12h10M4 18h7M17 15l4 4m0-4-4 4',
  'M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
]

const noop = () => {}

function Install({ w }: { w: Words }) {
  const [tool, setTool] = useState<string>('npm')
  const [copied, setCopied] = useState(false)
  const command = INSTALL.find(([t]) => t === tool)?.[1] ?? INSTALL[0][1]
  return (
    <div className="site-install">
      <Tabs value={tool} onValueChange={setTool}>
        <div className="site-install-head">
          <TabsList aria-label={w.install}>
            {INSTALL.map(([t]) => (
              <TabsTrigger key={t} value={t}>
                {t}
              </TabsTrigger>
            ))}
          </TabsList>
          <span className="site-install-note" data-hidden={tool !== 'npm' || undefined}>
            {w.recommended}
          </span>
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
    </div>
  )
}

/** The live glass composition on the right of the hero. */
function HeroScene({ w }: { w: Words }) {
  const h = w.hero
  const [offline, setOffline] = useState(true)
  const [distance, setDistance] = useState([42])
  return (
    <div className="site-hero-scene">
      <Toolbar aria-label={h.actions} className="site-hero-toolbar">
        <ToolbarButton aria-label={h.share}>
          <ShareIcon />
        </ToolbarButton>
        <ToolbarButton aria-label={h.favourite}>
          <HeartIcon />
        </ToolbarButton>
        <ToolbarSeparator />
        <ToolbarButton aria-label={h.add}>
          <PlusIcon />
        </ToolbarButton>
      </Toolbar>
      <Card className="site-hero-card">
        <CardHeader>
          <CardTitle aria-level={2}>{h.title}</CardTitle>
          <CardDescription>{h.text}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="site-hero-controls">
            <div className="site-row">
              <span className="site-strong">{h.offline}</span>
              <Switch aria-label={h.offline} checked={offline} onCheckedChange={setOffline} />
            </div>
            <div className="site-stack-sm">
              <div className="site-row">
                <span className="site-strong">{h.distance}</span>
                <span className="site-muted">{h.miles(distance[0] ?? 0)}</span>
              </div>
              <Slider
                aria-label={h.distance}
                min={0}
                max={100}
                value={distance}
                onValueChange={setDistance}
                style={{ width: '100%' }}
              />
            </div>
            <div className="site-row">
              <span className="site-strong">{w.guests}</span>
              <Stepper aria-label={w.guests} defaultValue={2} min={0} max={8} />
            </div>
            <Tabs defaultValue="week" className="site-center">
              <TabsList aria-label={h.range}>
                <TabsTrigger value="day">{h.day}</TabsTrigger>
                <TabsTrigger value="week">{h.week}</TabsTrigger>
                <TabsTrigger value="month">{h.month}</TabsTrigger>
              </TabsList>
              <TabsContent value="day" />
              <TabsContent value="week" />
              <TabsContent value="month" />
            </Tabs>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function Tile({
  area,
  title,
  text,
  children,
}: {
  area: string
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <article className="site-tile" data-area={area}>
      <header className="site-tile-head">
        <h3>{title}</h3>
        <p>{text}</p>
      </header>
      <div className="site-tile-body">{children}</div>
    </article>
  )
}

function Bento({ w, lang }: { w: Words; lang: Lang }) {
  const t = w.tiles
  return (
    <div className="site-bento">
      <Tile area="calendar" title={t.calendar[0]} text={t.calendar[1]}>
        <GlassSurface radius="card" className="site-calendar">
          <Calendar
            aria-label={w.date}
            today="2026-12-11"
            defaultValue="2026-12-18"
            locale={lang === 'zh' ? 'zh-CN' : 'en-US'}
            isDateDisabled={(date) => date.getDay() === 0}
          />
        </GlassSurface>
      </Tile>
      <Tile area="bars" title={t.bars[0]} text={t.bars[1]}>
        <div className="site-bars">
          <SearchField aria-label={w.search} placeholder={w.search} className="site-bars-search" />
          <TabBar aria-label={w.sections} defaultValue="home">
            <TabBarItem
              value="home"
              label={w.home}
              icon={<Glyph d="M4 11l8-6.5 8 6.5M6 10v9h12v-9" />}
            />
            <TabBarItem
              value="search"
              label={w.search}
              icon={<Glyph d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4" />}
            />
            <TabBarItem
              value="library"
              label={w.library}
              icon={<Glyph d="M5 4v16M10 4v16M15 5l4 15" />}
            />
          </TabBar>
        </div>
      </Tile>
      <Tile area="list" title={t.list[0]} text={t.list[1]}>
        <List aria-label={w.settings} className="site-list">
          <ListSection>
            <ListItem
              icon={<AirplaneGlyph />}
              iconColor="#ff9500"
              accessory={<Switch aria-label={w.airplane} />}
            >
              {w.airplane}
            </ListItem>
            <ListItem icon={<WifiGlyph />} detail="Home-5G" accessory="chevron" onClick={noop}>
              Wi-Fi
            </ListItem>
            <ListItem icon={<BellGlyph />} iconColor="#ff3b30" accessory="chevron" onClick={noop}>
              {w.notifications}
            </ListItem>
            <ListItem
              icon={<MoonGlyph />}
              iconColor="#5856d6"
              accessory={<Switch aria-label={w.focus} defaultChecked />}
            >
              {w.focus}
            </ListItem>
          </ListSection>
        </List>
      </Tile>
      <Tile area="meters" title={t.meters[0]} text={t.meters[1]}>
        <div className="site-stack">
          <Meter label="iCloud" value={38} max={50} valueText={w.storage} />
          <Progress label={w.maps} value={64} showValue />
        </div>
      </Tile>
      <Tile area="people" title={t.people[0]} text={t.people[1]}>
        <div className="site-stack">
          <div className="site-row">
            <Avatar name="Jony Appleseed" size="lg" />
            <div className="site-grow">
              <div className="site-strong">Jony Appleseed</div>
              <div className="site-muted">{w.design}</div>
            </div>
            <Button size="icon-sm" variant="tinted" aria-label={w.addFriend + ': Jony Appleseed'}>
              <PlusIcon />
            </Button>
          </div>
          <div className="site-row">
            <Avatar name="Mia Chen" size="lg" />
            <div className="site-grow">
              <div className="site-strong">Mia Chen</div>
              <div className="site-muted">{w.engineering}</div>
            </div>
            <Button size="icon-sm" variant="tinted" aria-label={w.addFriend + ': Mia Chen'}>
              <PlusIcon />
            </Button>
          </div>
        </div>
      </Tile>
      <Tile area="buttons" title={t.buttons[0]} text={t.buttons[1]}>
        <div className="site-buttons">
          <Button variant="prominent">{w.buttons[0]}</Button>
          <Button variant="glass">{w.buttons[1]}</Button>
          <Button variant="tinted">{w.buttons[2]}</Button>
          <Button variant="plain">{w.buttons[3]}</Button>
        </div>
      </Tile>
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

function Footer({ w, lang }: { w: Words; lang: Lang }) {
  const f = w.footer
  return (
    <footer className="site-home-footer">
      <div className="site-footer-grid">
        <div className="site-footer-brand">
          <Logo />
          <p>{f.tagline}</p>
        </div>
        <nav aria-labelledby="site-footer-docs" className="site-footer-col">
          <h2 id="site-footer-docs">{f.docs}</h2>
          <Link href={'/' + lang + '/docs'}>{f.intro}</Link>
          <Link href={'/' + lang + '/docs/installation'}>{f.installation}</Link>
          <Link href={'/' + lang + '/docs/components/button'}>{f.components}</Link>
        </nav>
        <nav aria-labelledby="site-footer-res" className="site-footer-col">
          <h2 id="site-footer-res">{f.resources}</h2>
          <a href={GITHUB}>GitHub</a>
          <a href={NPM}>npm</a>
          <a href={STORYBOOK}>Storybook</a>
          <a href={GITHUB + '/blob/main/CHANGELOG.md'}>{f.changelog}</a>
        </nav>
      </div>
      <p className="site-footer-legal">{f.license}</p>
    </footer>
  )
}

export function Landing({ lang }: { lang: Lang }) {
  const w: Words = WORDS[lang]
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
            {w.skip}
          </a>
          <header className="site-home-header">
            <GlassSurface
              radius="pill"
              material="regular"
              elevation="raised"
              specular="edge"
              className="site-home-bar"
            >
              <Link href={'/' + lang} className="site-home-logo" aria-label="Liquid Glass UI">
                <Logo />
              </Link>
              <nav aria-label={w.nav.main} className="site-home-links">
                <NavLink href={'/' + lang + '/docs'}>{w.nav.docs}</NavLink>
                <NavLink href={'/' + lang + '/docs/components/button'}>{w.nav.components}</NavLink>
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
              <div className="site-hero-copy">
                <p className="site-eyebrow">{w.eyebrow}</p>
                <h1
                  id="site-hero-title"
                  className="site-hero-title"
                  lang={lang === 'zh' ? 'zh-CN' : 'en'}
                >
                  {TITLES[lang]}
                </h1>
                <p className="site-hero-lead">{w.lead}</p>
                <div className="site-hero-cta">
                  <Link
                    href={'/' + lang + '/docs/installation'}
                    className={buttonVariants({ variant: 'prominent', size: 'lg' })}
                  >
                    {w.start}
                  </Link>
                  <GlassSurface
                    as={Link}
                    {...({ href: '/' + lang + '/docs/components/button' } as Record<
                      string,
                      string
                    >)}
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
              </div>
              <HeroScene w={w} />
            </section>

            <section className="site-section" aria-labelledby="site-live-title">
              <div className="site-section-head">
                <h2 id="site-live-title">{w.liveTitle}</h2>
                <p>{w.liveText}</p>
              </div>
              <Bento w={w} lang={lang} />
            </section>

            <section className="site-section" aria-labelledby="site-features-title">
              <div className="site-section-head">
                <h2 id="site-features-title">{w.featuresTitle}</h2>
                <p>{w.featuresText}</p>
              </div>
              <ul className="site-feature-grid">
                {w.features.map(([title, text], i) => (
                  <li key={title} className="site-feature">
                    <span className="site-feature-icon">
                      <Glyph d={FEATURE_ICONS[i] ?? FEATURE_ICONS[0]!} />
                    </span>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </li>
                ))}
              </ul>
            </section>
          </main>

          <Footer w={w} lang={lang} />
        </LiquiBackdrop>
      </TooltipProvider>
    </ThemeProvider>
  )
}
