import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './components/Badge'
import { Button } from './components/Button'
import { Checkbox } from './components/Checkbox'
import {
  Dialog,
  DialogAction,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './components/Dialog'
import { Input } from './components/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/Select'
import { Switch } from './components/Switch'
import { TabBar, TabBarItem } from './components/TabBar'
import { Tabs, TabsList, TabsTrigger } from './components/Tabs'
import { Textarea } from './components/Textarea'
import { Toolbar, ToolbarButton, ToolbarSeparator } from './components/Toolbar'

function Dot() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="7" />
    </svg>
  )
}

/** Mixed Latin / CJK labels, icons and states in one place, for pixel-level review. */
function Detail() {
  return (
    <div style={{ display: 'grid', gap: 20, justifyItems: 'start', width: 520 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="prominent">继续</Button>
        <Button>稍后再说</Button>
        <Button variant="tinted">Tinted 标签</Button>
        <Button variant="prominent" loading>
          保存中
        </Button>
        <Button size="icon" aria-label="Add">
          +
        </Button>
        <Button size="icon-sm" aria-label="More">
          <Dot />
        </Button>
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <Badge>新</Badge>
        <Badge variant="accent">Yosemite 优胜美地</Badge>
        <Badge variant="success">已完成</Badge>
        <Badge variant="warning">待处理</Badge>
        <Badge variant="danger">失败</Badge>
      </div>
      <Tabs defaultValue="day">
        <TabsList aria-label="范围">
          <TabsTrigger value="day">日</TabsTrigger>
          <TabsTrigger value="week">周</TabsTrigger>
          <TabsTrigger value="month">本月 Month</TabsTrigger>
        </TabsList>
      </Tabs>
      <Input placeholder="搜索路线" aria-label="搜索" />
      <Textarea placeholder="写点什么…" aria-label="备注" />
      <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
        <Checkbox label="包含笔记" defaultChecked />
        <Checkbox label="Unchecked 未选" />
        <Switch label="蜂窝网络" defaultChecked />
        <Switch label="Off" />
      </div>
      <Toolbar aria-label="工具">
        <ToolbarButton aria-label="a" icon={<Dot />} />
        <ToolbarButton aria-label="b" icon={<Dot />} aria-pressed="true" />
        <ToolbarSeparator />
        <ToolbarButton aria-label="c">字</ToolbarButton>
      </Toolbar>
      <TabBar aria-label="导航" defaultValue="home">
        <TabBarItem value="home" label="首页" icon={<Dot />} />
        <TabBarItem value="search" label="Search 搜索" icon={<Dot />} />
        <TabBarItem value="me" label="我的" icon={<Dot />} />
      </TabBar>
    </div>
  )
}

const meta = {
  tags: ['!autodocs'],
  title: 'Overview/Detail',
  component: Detail,
} satisfies Meta<typeof Detail>

export default meta
type Story = StoryObj<typeof meta>

export const CJK: Story = {}

export const SelectOpenCJK: Story = {
  render: () => (
    <Select defaultValue="pear" defaultOpen>
      <SelectTrigger aria-label="水果">
        <SelectValue placeholder="请选择" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">苹果</SelectItem>
        <SelectItem value="pear">梨子（已选择）</SelectItem>
        <SelectItem value="plum">李子</SelectItem>
      </SelectContent>
    </Select>
  ),
}

export const AlertOpenCJK: Story = {
  render: () => (
    <Dialog defaultOpen>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>删除路线点？</DialogTitle>
          <DialogDescription>此操作无法撤销。</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogAction>取消</DialogAction>
          <DialogAction tone="destructive">删除</DialogAction>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
}
