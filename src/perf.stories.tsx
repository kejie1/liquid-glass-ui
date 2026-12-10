import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './components/Button'
import { GlassSurface } from './components/GlassSurface'
import { List, ListItem, ListSection } from './components/List'
import { NavigationBar, NavigationBarButton } from './components/NavigationBar'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from './components/Popover'
import { TabBar, TabBarItem } from './components/TabBar'
import { PlusIcon, ShareIcon } from './stories/icons'

/**
 * A long, phone-sized page with many glass surfaces over the photo: the page the performance
 * measurements scroll (see the "Performance" section of the README). Not a design reference.
 */
interface StressArgs {
  cards: number
  buttons: number
}

const meta: Meta<StressArgs> = {
  tags: ['!autodocs'],
  title: 'Overview/Performance',
  parameters: { layout: 'fullscreen' },
  args: { cards: 36, buttons: 24 },
}
export default meta
type Story = StoryObj<StressArgs>

function Icon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d={path} />
    </svg>
  )
}

const noop = () => {}

export const Stress: Story = {
  render: ({ cards, buttons }) => (
    <div data-perf-page style={{ width: '100%', maxWidth: 430, paddingBottom: 120 }}>
      <div style={{ position: 'sticky', top: 0, zIndex: 5 }}>
        <NavigationBar
          title="Library"
          leading={
            <NavigationBarButton aria-label="Share">
              <ShareIcon />
            </NavigationBarButton>
          }
          trailing={
            <NavigationBarButton aria-label="Add">
              <PlusIcon />
            </NavigationBarButton>
          }
        />
      </div>
      <div style={{ margin: '12px 0' }}>
        <Popover defaultOpen>
          <PopoverTrigger asChild>
            <Button>Display</Button>
          </PopoverTrigger>
          <PopoverContent align="start">
            <PopoverTitle>Text Size</PopoverTitle>
            <PopoverDescription>Drag to choose a comfortable reading size.</PopoverDescription>
          </PopoverContent>
        </Popover>
      </div>
      <List>
        <ListSection header="Settings">
          {['Wi-Fi', 'Bluetooth', 'Cellular', 'Hotspot', 'Battery'].map((label) => (
            <ListItem key={label} accessory="chevron" onClick={noop}>
              {label}
            </ListItem>
          ))}
        </ListSection>
      </List>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: '16px 0' }}>
        {Array.from({ length: buttons }, (_, i) => (
          <Button key={i} variant={i % 3 === 0 ? 'glass' : i % 3 === 1 ? 'tinted' : 'glass'}>
            Action {i + 1}
          </Button>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {Array.from({ length: cards }, (_, i) => (
          <GlassSurface key={i} radius="card" style={{ padding: 16, minHeight: 120 }}>
            <strong style={{ display: 'block', fontSize: 17 }}>Trail {i + 1}</strong>
            <span style={{ fontSize: 13, opacity: 0.7 }}>
              {(3 + (i % 7) * 1.4).toFixed(1)} km · {40 + i * 3} min
            </span>
          </GlassSurface>
        ))}
      </div>
      <div
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 16,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 5,
        }}
      >
        <TabBar aria-label="Sections" defaultValue="home">
          <TabBarItem value="home" label="Home" icon={<Icon path="M4 11 12 4l8 7v9H4v-9Z" />} />
          <TabBarItem
            value="search"
            label="Search"
            icon={<Icon path="M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Zm5-2 4 4" />}
          />
          <TabBarItem value="library" label="Library" icon={<Icon path="M6 4h12v16H6z" />} />
        </TabBar>
      </div>
    </div>
  ),
}
