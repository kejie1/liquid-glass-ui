import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'
import { BellIcon, CopyIcon, EllipsisIcon, HeartIcon, ShareIcon, TrashIcon } from './stories/icons'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './components/Accordion'
import { ActivityIndicator } from './components/ActivityIndicator'
import { Avatar } from './components/Avatar'
import { Button } from './components/Button'
import { Card } from './components/Card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './components/DropdownMenu'
import { NumberField } from './components/NumberField'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from './components/Popover'
import { Progress } from './components/Progress'
import { RadioGroup, RadioGroupItem } from './components/RadioGroup'
import { SearchField } from './components/SearchField'
import { Separator } from './components/Separator'
import { Slider } from './components/Slider'
import { Stepper } from './components/Stepper'
import {
  Toast,
  ToastAction,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from './components/Toast'

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="lg-board-cell">
      <div className="lg-board-label">{label}</div>
      {children}
    </section>
  )
}

function Board() {
  return (
    <div className="lg-board">
      <Cell label="Search field">
        <SearchField
          aria-label="搜索"
          placeholder="搜索地点、步道"
          defaultValue="优胜美地"
          style={{ width: 340 }}
        />
        <SearchField aria-label="Search" style={{ width: 340 }} />
      </Cell>
      <Cell label="Number field · Stepper">
        <div style={{ width: 220 }}>
          <NumberField aria-label="Guests" defaultValue={2} min={1} max={8} />
        </div>
        <Card style={{ width: 340, padding: '4px 0' }}>
          <div className="lg-list-row-demo">
            <span>入住人数 · 2</span>
            <Stepper aria-label="入住人数" defaultValue={2} min={1} max={8} />
          </div>
          <div className="lg-list-row-demo">
            <span>Rooms · 1</span>
            <Stepper aria-label="Rooms" defaultValue={1} min={1} max={4} />
          </div>
        </Card>
      </Cell>
      <Cell label="Slider">
        <Slider aria-label="Brightness" defaultValue={[62]} style={{ width: 340 }} />
        <Slider thumbLabel={['最低价', '最高价']} defaultValue={[20, 76]} style={{ width: 340 }} />
      </Cell>
      <Cell label="Radio group">
        <Card style={{ width: 340, padding: 20 }}>
          <RadioGroup aria-label="出行方式" defaultValue="transit">
            <RadioGroupItem value="drive" label="驾车 Drive" />
            <RadioGroupItem value="transit" label="公共交通 Transit" />
            <RadioGroupItem value="walk" label="步行 Walk" disabled />
          </RadioGroup>
        </Card>
      </Cell>
      <Cell label="Progress · Activity indicator">
        <Card style={{ width: 340, padding: 20, display: 'grid', gap: 18 }}>
          <Progress label="正在下载离线地图" value={64} showValue />
          <Progress label="Preparing…" value={null} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 15 }}>
            <ActivityIndicator />
            <ActivityIndicator size="large" />
            <span>加载中 Loading</span>
          </div>
        </Card>
      </Cell>
      <Cell label="Avatar · Separator">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar size="sm" name="Jony Appleseed" />
          <Avatar size="md" name="李雷" />
          <Avatar size="lg" name="韩梅梅" />
          <Avatar size="xl" name="Tim Cook" />
          <Avatar size="lg" />
        </div>
        <Card style={{ width: 340, padding: '14px 20px', display: 'grid', gap: 12, fontSize: 17 }}>
          <span>Mist Trail</span>
          <Separator />
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 22, fontSize: 15 }}>
            <span>3.2 km</span>
            <Separator orientation="vertical" />
            <span>2 小时</span>
            <Separator orientation="vertical" />
            <span>中等</span>
          </div>
        </Card>
      </Cell>
      <Cell label="Accordion">
        <div style={{ width: 380 }}>
          <Accordion type="single" collapsible defaultValue="a">
            <AccordionItem value="a">
              <AccordionTrigger>开放时间 Hours</AccordionTrigger>
              <AccordionContent>全年开放，全天 24 小时。冬季部分道路封闭。</AccordionContent>
            </AccordionItem>
            <AccordionItem value="b">
              <AccordionTrigger>Entrance Fees</AccordionTrigger>
              <AccordionContent>$35 per vehicle.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="c">
              <AccordionTrigger>携带宠物</AccordionTrigger>
              <AccordionContent>宠物须拴绳。</AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </Cell>
    </div>
  )
}

function Overlays() {
  return (
    <ToastProvider duration={Infinity}>
      <div style={{ display: 'flex', gap: 420, alignItems: 'flex-start', paddingTop: 150 }}>
        <DropdownMenu defaultOpen modal={false}>
          <DropdownMenuTrigger asChild>
            <Button size="icon" aria-label="More">
              <EllipsisIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem icon={<CopyIcon />} shortcut="⌘C">
              拷贝
            </DropdownMenuItem>
            <DropdownMenuItem icon={<ShareIcon />}>Share…</DropdownMenuItem>
            <DropdownMenuItem icon={<HeartIcon />}>个人收藏</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem icon={<TrashIcon />} tone="destructive">
              删除 Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Popover defaultOpen modal={false}>
          <PopoverTrigger asChild>
            <Button>显示设置</Button>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            onOpenAutoFocus={(event) => event.preventDefault()}
            onFocusOutside={(event) => event.preventDefault()}
            onInteractOutside={(event) => event.preventDefault()}
          >
            <PopoverTitle>文字大小 Text Size</PopoverTitle>
            <PopoverDescription>拖动滑块调整阅读时的文字大小。</PopoverDescription>
            <Slider aria-label="文字大小" defaultValue={[50]} style={{ width: '100%' }} />
          </PopoverContent>
        </Popover>
      </div>
      <Toast defaultOpen icon={<BellIcon />}>
        <ToastTitle>提醒已设置</ToastTitle>
        <ToastDescription>日出前 30 分钟通知你出发。</ToastDescription>
        <ToastAction altText="撤销提醒">撤销</ToastAction>
      </Toast>
      <ToastViewport />
    </ToastProvider>
  )
}

const meta = { tags: ['!autodocs'], title: 'Overview/Components', component: Board } satisfies Meta<
  typeof Board
>
export default meta
type Story = StoryObj<typeof meta>

export const Controls: Story = {}
export const FloatingLayer: Story = { render: () => <Overlays /> }
