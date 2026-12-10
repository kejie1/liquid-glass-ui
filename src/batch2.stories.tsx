import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useRef, type ReactNode } from 'react'
import { HeartIcon } from './stories/icons'
import { Autocomplete } from './components/Autocomplete'
import { Button } from './components/Button'
import { Card } from './components/Card'
import { CheckboxGroup, CheckboxGroupItem, CheckboxGroupParent } from './components/CheckboxGroup'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './components/Collapsible'
import { Combobox } from './components/Combobox'
import { Field, FieldDescription, FieldError, FieldLabel } from './components/Field'
import { Fieldset, FieldsetLegend } from './components/Fieldset'
import { Form } from './components/Form'
import { Input } from './components/Input'
import { Meter } from './components/Meter'
import { MultiSelect } from './components/MultiSelect'
import { OTPField } from './components/OTPField'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from './components/Popover'
import { Switch } from './components/Switch'
import { Toggle } from './components/Toggle'
import { ToggleGroup, ToggleGroupItem } from './components/ToggleGroup'

const meta = {
  tags: ['!autodocs'],
  title: 'Overview/Forms & Selection',
  parameters: { layout: 'centered' },
} satisfies Meta
export default meta
type Story = StoryObj

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="lg-board-cell">
      <div className="lg-board-label">{label}</div>
      {children}
    </section>
  )
}

const parks = [
  { value: 'yose', label: 'Yosemite', description: 'California' },
  { value: 'zion', label: 'Zion', description: 'Utah' },
  { value: 'jiuz', label: '九寨沟', description: '四川' },
  { value: 'zhang', label: '张家界', description: '湖南' },
]

function OpenCombobox() {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const input = ref.current
    if (!input) return
    input.focus()
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
  }, [])
  return (
    <Combobox
      ref={ref}
      aria-label="Park"
      options={parks}
      defaultValue="jiuz"
      style={{ width: 340 }}
    />
  )
}

const keep = (event: Event) => event.preventDefault()

function Board() {
  return (
    <div className="lg-board">
      <Cell label="Toggle · Toggle group">
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <Toggle aria-label="Favorite" size="icon" defaultPressed>
            <HeartIcon />
          </Toggle>
          <Toggle>静音</Toggle>
          <Toggle defaultPressed>Wi-Fi</Toggle>
          <Toggle size="sm">Small</Toggle>
        </div>
        <ToggleGroup type="multiple" defaultValue={['bold']} aria-label="文字样式">
          <ToggleGroupItem value="bold">粗体</ToggleGroupItem>
          <ToggleGroupItem value="italic">斜体</ToggleGroupItem>
          <ToggleGroupItem value="underline">下划线</ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup type="single" defaultValue="week" aria-label="Range">
          <ToggleGroupItem value="day">Day</ToggleGroupItem>
          <ToggleGroupItem value="week">Week</ToggleGroupItem>
          <ToggleGroupItem value="month">Month</ToggleGroupItem>
          <ToggleGroupItem value="year">Year</ToggleGroupItem>
        </ToggleGroup>
      </Cell>
      <Cell label="Checkbox group">
        <Card style={{ width: 340, padding: 20 }}>
          <CheckboxGroup
            aria-label="通知"
            allValues={['mail', 'push', 'sms']}
            defaultValue={['push']}
          >
            <CheckboxGroupParent label="全部通知 All" />
            <CheckboxGroupItem value="mail" label="邮件 Email" />
            <CheckboxGroupItem value="push" label="推送 Push" />
            <CheckboxGroupItem value="sms" label="短信 SMS" />
          </CheckboxGroup>
        </Card>
      </Cell>
      <Cell label="Field · Fieldset · Form">
        <Card style={{ width: 340, padding: 20 }}>
          <Form errors={{ password: '密码至少需要 8 个字符。' }} aria-label="Sign up">
            <Fieldset>
              <FieldsetLegend>账户 Account</FieldsetLegend>
              <Field name="email" required>
                <FieldLabel>Email</FieldLabel>
                <Input type="email" defaultValue="tim@apple.com" />
                <FieldDescription>We only use it for trip updates.</FieldDescription>
              </Field>
              <Field name="password" required>
                <FieldLabel>密码</FieldLabel>
                <Input type="password" defaultValue="1234" />
                <FieldError />
              </Field>
            </Fieldset>
          </Form>
        </Card>
      </Cell>
      <Cell label="Combobox (open)">
        <OpenCombobox />
        <div style={{ height: 236 }} />
      </Cell>
      <Cell label="Multi-select">
        <div style={{ display: 'grid', gap: 14, width: 340 }}>
          <MultiSelect
            aria-label="水果"
            options={[
              { value: 'apple', label: 'Apple' },
              { value: 'pear', label: '梨 Pear' },
              { value: 'plum', label: 'Plum' },
              { value: 'peach', label: '桃子' },
              { value: 'fig', label: 'Fig', disabled: true },
            ]}
            defaultValue={['apple', 'pear', 'plum']}
          />
          <MultiSelect
            aria-label="景点"
            options={[
              { value: 'apple', label: 'Apple' },
              { value: 'pear', label: '梨 Pear' },
              { value: 'plum', label: 'Plum' },
              { value: 'peach', label: '桃子' },
              { value: 'fig', label: 'Fig', disabled: true },
            ]}
            defaultValue={['apple', 'peach']}
          />
          <MultiSelect aria-label="Empty" options={[]} placeholder="选择景点 Choose…" />
          <MultiSelect aria-label="Off" options={[]} disabled placeholder="Disabled" />
        </div>
      </Cell>
      <Cell label="Multi-select (open · searchable · select all)">
        <MultiSelect
          aria-label="水果 Fruit"
          options={[
            { value: 'apple', label: 'Apple' },
            { value: 'pear', label: '梨 Pear' },
            { value: 'plum', label: 'Plum' },
            { value: 'peach', label: '桃子' },
            { value: 'fig', label: 'Fig', disabled: true },
          ]}
          defaultValue={['pear']}
          defaultOpen
          searchable
          selectAll
          searchPlaceholder="搜索 Search"
          selectAllLabel="全选 All"
        />
        <div style={{ height: 330 }} />
      </Cell>
      <Cell label="Autocomplete · OTP field">
        <Autocomplete
          aria-label="City"
          options={[{ value: 'sz', label: '深圳 Shenzhen' }]}
          defaultValue="深圳 Shenzhen"
          style={{ width: 340 }}
        />
        <Field>
          <FieldLabel>短信验证码</FieldLabel>
          <OTPField defaultValue="4821" />
        </Field>
        <OTPField aria-label="Code" defaultValue="000000" invalid />
      </Cell>
      <Cell label="Meter">
        <Card style={{ width: 340, padding: 20, display: 'grid', gap: 18 }}>
          <Meter label="iCloud 存储" value={38} max={50} valueText="38 GB / 50 GB" />
          <Meter label="Battery" value={82} low={20} high={50} optimum={100} valueText="82%" />
          <Meter label="Battery" value={35} low={20} high={50} optimum={100} valueText="35%" />
          <Meter label="电量不足" value={12} low={20} high={50} optimum={100} valueText="12%" />
        </Card>
      </Cell>
      <Cell label="Collapsible">
        <Card style={{ width: 340, padding: '6px 0' }}>
          <Collapsible defaultOpen>
            <CollapsibleTrigger>高级选项</CollapsibleTrigger>
            <CollapsibleContent>
              <div style={{ display: 'grid', gap: 12 }}>
                <Switch label="使用代理" />
                <Switch label="Low Data Mode" defaultChecked />
              </div>
            </CollapsibleContent>
          </Collapsible>
          <Collapsible>
            <CollapsibleTrigger>Privacy</CollapsibleTrigger>
            <CollapsibleContent>Hidden</CollapsibleContent>
          </Collapsible>
        </Card>
      </Cell>
      <Cell label="Popover tail">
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
        <div style={{ height: 130 }} />
      </Cell>
    </div>
  )
}

export const Board_: Story = { name: 'Board', render: () => <Board /> }
