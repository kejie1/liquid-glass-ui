import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar } from './components/Avatar'
import { Badge } from './components/Badge'
import { Button } from './components/Button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './components/Card'
import { Calendar } from './components/DatePicker'
import { GlassSurface } from './components/GlassSurface'
import { List, ListItem, ListSection } from './components/List'
import { Meter } from './components/Meter'
import { Progress } from './components/Progress'
import { SearchField } from './components/SearchField'
import { Slider } from './components/Slider'
import { Stepper } from './components/Stepper'
import { Switch } from './components/Switch'
import { TabBar, TabBarItem } from './components/TabBar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/Tabs'
import { Toolbar, ToolbarButton, ToolbarSeparator } from './components/Toolbar'
import {
  AirplaneGlyph,
  BellGlyph,
  HeartIcon,
  MoonGlyph,
  PlusIcon,
  ShareIcon,
  WifiGlyph,
} from './stories/icons'

/**
 * The picture at the top of the README and the docs landing page: a handful of real components
 * on one wallpaper. `scripts/hero.mjs` photographs it in both appearances. It is not a
 * component page, so it opts out of Autodocs.
 */
const meta = {
  tags: ['!autodocs'],
  title: 'Overview/Hero',
  parameters: { layout: 'fullscreen' },
} satisfies Meta
export default meta
type Story = StoryObj

const noop = () => {}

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

function Scene() {
  return (
    <div
      style={{
        width: 1240,
        height: 612,
        padding: '34px 40px',
        display: 'grid',
        gridTemplateColumns: '352px 1fr 318px',
        gap: 26,
        alignItems: 'start',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'grid', gap: 22 }}>
        <GlassSurface
          radius="card"
          style={{ padding: '14px 16px 16px', width: '100%', boxSizing: 'border-box' }}
        >
          <Calendar
            aria-label="Date"
            today="2026-12-11"
            defaultValue="2026-12-18"
            isDateDisabled={(date) => date.getDay() === 0}
          />
        </GlassSurface>
        <Card>
          <CardContent>
            <Meter label="iCloud" value={38} max={50} valueText="38 GB of 50 GB" />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 600 }}>Guests</span>
              <Stepper aria-label="Guests" defaultValue={2} min={0} max={8} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div style={{ display: 'grid', gap: 22, justifyItems: 'center' }}>
        <Toolbar aria-label="Actions">
          <ToolbarButton aria-label="Share">
            <ShareIcon />
          </ToolbarButton>
          <ToolbarButton aria-label="Favourite">
            <HeartIcon />
          </ToolbarButton>
          <ToolbarSeparator />
          <ToolbarButton aria-label="Add">
            <PlusIcon />
          </ToolbarButton>
        </Toolbar>
        <Card style={{ width: '100%' }}>
          <CardHeader>
            <CardTitle>Half Dome</CardTitle>
            <CardDescription>
              Glass that refracts what is behind it, the way a widget sits over a photo.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Badge variant="accent">12 miles</Badge>
              <Badge variant="success">Open</Badge>
              <Badge>Moderate</Badge>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="prominent">Start</Button>
            <Button variant="glass">Save</Button>
            <Button variant="plain">Details</Button>
          </CardFooter>
        </Card>
        <Tabs defaultValue="week">
          <TabsList aria-label="Range">
            <TabsTrigger value="day">Day</TabsTrigger>
            <TabsTrigger value="week">Week</TabsTrigger>
            <TabsTrigger value="month">Month</TabsTrigger>
          </TabsList>
          <TabsContent value="day" />
          <TabsContent value="week" />
          <TabsContent value="month" />
        </Tabs>
        <div style={{ width: 300 }}>
          <Slider aria-label="Brightness" defaultValue={[64]} />
        </div>
        <TabBar aria-label="Sections" defaultValue="home">
          <TabBarItem
            value="home"
            label="Home"
            icon={<TabIcon d="M4 11l8-6.5 8 6.5M6 10v9h12v-9" />}
          />
          <TabBarItem
            value="search"
            label="Search"
            icon={<TabIcon d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4" />}
          />
          <TabBarItem
            value="library"
            label="Library"
            icon={<TabIcon d="M5 4v16M10 4v16M15 5l4 15" />}
          />
        </TabBar>
      </div>

      <div style={{ display: 'grid', gap: 22 }}>
        <SearchField aria-label="Search" placeholder="Search" />
        <List aria-label="Settings">
          <ListSection>
            <ListItem
              icon={<AirplaneGlyph />}
              iconColor="#ff9500"
              accessory={<Switch aria-label="Airplane Mode" />}
            >
              Airplane Mode
            </ListItem>
            <ListItem icon={<WifiGlyph />} detail="Home-5G" accessory="chevron" onClick={noop}>
              Wi-Fi
            </ListItem>
            <ListItem icon={<BellGlyph />} iconColor="#ff3b30" accessory="chevron" onClick={noop}>
              Notifications
            </ListItem>
            <ListItem
              icon={<MoonGlyph />}
              iconColor="#5856d6"
              accessory={<Switch aria-label="Focus" defaultChecked />}
            >
              Focus
            </ListItem>
          </ListSection>
        </List>
        <Card>
          <CardContent>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Avatar name="Jony Appleseed" size="lg" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>Jony Appleseed</div>
                <div style={{ fontSize: 13, opacity: 0.7 }}>Design · Cupertino</div>
              </div>
              <Button size="icon-sm" variant="tinted" aria-label="Add friend">
                <PlusIcon />
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Progress label="Downloading maps" value={64} showValue />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export const Showcase: Story = {
  render: () => (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <Scene />
    </div>
  ),
}
