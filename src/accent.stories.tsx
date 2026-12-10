import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ReactNode } from 'react'
import { ACCENT_NAMES, ThemeProvider, type AccentColor } from './theme'
import { Badge } from './components/Badge'
import { Button } from './components/Button'
import { Card } from './components/Card'
import { Checkbox } from './components/Checkbox'
import { ListItem, List, ListSection } from './components/List'
import { Meter } from './components/Meter'
import { MultiSelect } from './components/MultiSelect'
import { PageControl } from './components/PageControl'
import { Progress } from './components/Progress'
import { RadioGroup, RadioGroupItem } from './components/RadioGroup'
import { Slider } from './components/Slider'
import { Switch } from './components/Switch'
import { Tabs, TabsList, TabsTrigger } from './components/Tabs'
import { Toggle } from './components/Toggle'
import { ToggleGroup, ToggleGroupItem } from './components/ToggleGroup'

const meta = {
  tags: ['!autodocs'],
  title: 'Overview/Accent colors',
  parameters: { layout: 'centered' },
} satisfies Meta
export default meta
type Story = StoryObj

const BRAND = '#d946ef'

const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const

function Label({ children }: { children: ReactNode }) {
  return <div className="lg-board-label">{children}</div>
}

/** A representative set of controls, in the accent of its provider. */
function Sampler({ title }: { title: string }) {
  return (
    <Card style={{ width: 360, padding: 20, display: 'grid', gap: 14 }}>
      <Label>{title}</Label>
      <div style={row}>
        <Button variant="prominent">Continue</Button>
        <Button variant="tinted">Share</Button>
        <Button variant="plain">Cancel</Button>
        <Badge variant="accent">New</Badge>
      </div>
      <div style={row}>
        <Switch aria-label="Switch" defaultChecked />
        <ThemeProvider tintSwitch>
          <Switch aria-label="Tinted switch" defaultChecked />
        </ThemeProvider>
        <Checkbox aria-label="Checked" defaultChecked />
        <Checkbox aria-label="Mixed" checked="indeterminate" />
        <Toggle defaultPressed>Wi-Fi</Toggle>
      </div>
      <RadioGroup aria-label="Size" defaultValue="m" orientation="horizontal">
        <RadioGroupItem value="s" label="S" />
        <RadioGroupItem value="m" label="M" />
        <RadioGroupItem value="l" label="L" />
      </RadioGroup>
      <Slider aria-label="Volume" defaultValue={[64]} />
      <Progress label="Downloading" value={64} showValue />
      <Meter label="Storage" value={38} max={50} valueText="38 / 50 GB" />
      <Tabs defaultValue="week">
        <TabsList aria-label="Range">
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger value="week">Week</TabsTrigger>
          <TabsTrigger value="month">Month</TabsTrigger>
        </TabsList>
      </Tabs>
      <ToggleGroup type="single" defaultValue="b" aria-label="Style">
        <ToggleGroupItem value="a">粗体</ToggleGroupItem>
        <ToggleGroupItem value="b">斜体</ToggleGroupItem>
        <ToggleGroupItem value="c">下划线</ToggleGroupItem>
      </ToggleGroup>
      <MultiSelect
        aria-label="Fruit"
        options={['Apple', 'Pear', 'Plum', 'Peach'].map((v) => ({ value: v, label: v }))}
        defaultValue={['Apple', 'Pear']}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <a className="lg-link" href="#accent" onClick={(e) => e.preventDefault()}>
          Learn more
        </a>
        <PageControl count={5} defaultValue={2} />
      </div>
    </Card>
  )
}

const accents: Array<[string, AccentColor]> = [
  ['blue (default)', 'blue'],
  ['purple', 'purple'],
  ['orange', 'orange'],
  ['green', 'green'],
  ['yellow (black ink)', 'yellow'],
  [`custom ${BRAND}`, BRAND],
]

/** The same controls across accents. Switch the toolbar's Theme to see the dark variants. */
export const Board: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 360px)', gap: 24 }}>
      {accents.map(([label, accent]) => (
        <ThemeProvider key={label} accent={accent}>
          <Sampler title={label} />
        </ThemeProvider>
      ))}
    </div>
  ),
}

/** Every Apple system colour: filled, tinted and the check of a list row. */
export const Presets: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 270px)', gap: 16 }}>
      {ACCENT_NAMES.map((name) => (
        <ThemeProvider key={name} accent={name}>
          <Card style={{ padding: 16, display: 'grid', gap: 10 }}>
            <Label>{name}</Label>
            <div style={row}>
              <Button variant="prominent" size="sm">
                Done
              </Button>
              <Button variant="tinted" size="sm">
                Edit
              </Button>
            </div>
            <div style={row}>
              <Checkbox aria-label={`${name} checkbox`} defaultChecked />
              <Toggle defaultPressed size="sm">
                On
              </Toggle>
              <Badge variant="accent">{name}</Badge>
            </div>
            <Progress aria-label={name} value={60} />
          </Card>
        </ThemeProvider>
      ))}
    </div>
  ),
}

/** Scopes nest: the innermost accent wins, and a scope that sets none inherits. */
export const Nested: Story = {
  render: () => (
    <ThemeProvider accent="indigo">
      <Card style={{ padding: 20, display: 'grid', gap: 14, width: 420 }}>
        <Label>indigo</Label>
        <Button variant="prominent">Outer</Button>
        <ThemeProvider accent="pink">
          <Label>pink, nested</Label>
          <Button variant="prominent">Inner</Button>
          <ThemeProvider>
            <Label>no accent: inherits pink</Label>
            <Button variant="tinted">Inherited</Button>
          </ThemeProvider>
        </ThemeProvider>
      </Card>
    </ThemeProvider>
  ),
}

/** Pick any colour. The dark variant, hover, tints and the ink on the fill are all derived. */
export const CustomColor: Story = {
  render: function Render() {
    const [color, setColor] = useState('#ff4d00')
    return (
      <ThemeProvider accent={color}>
        <div style={{ display: 'grid', gap: 16 }}>
          <label style={{ ...row, color: 'var(--lg-label)' }}>
            Accent
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              aria-label="Accent colour"
            />
            <code>{color}</code>
          </label>
          <Sampler title="custom" />
        </div>
      </ThemeProvider>
    )
  },
}

/** An accent on a list: the row icon and the checkmark. */
export const InList: Story = {
  render: () => (
    <ThemeProvider accent="green">
      <List style={{ width: 360 }}>
        <ListSection header="Appearance">
          <ListItem accessory="check" onClick={() => {}}>
            Automatic
          </ListItem>
          <ListItem onClick={() => {}}>浅色</ListItem>
        </ListSection>
      </List>
    </ThemeProvider>
  ),
}

/** Menus render in a portal; inside a ThemeProvider the portal carries the same accent. */
export const OverlaysFollowTheScope: Story = {
  render: () => (
    <ThemeProvider accent="green">
      <div style={{ width: 360, height: 360 }}>
        <MultiSelect
          aria-label="Fruit"
          defaultOpen
          searchable
          options={['Apple', 'Pear', 'Plum', 'Peach', 'Mango'].map((v) => ({ value: v, label: v }))}
          defaultValue={['Apple', 'Pear']}
        />
      </div>
    </ThemeProvider>
  ),
}
