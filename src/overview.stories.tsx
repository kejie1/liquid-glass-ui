import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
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
import { GlassSurface } from './components/GlassSurface'
import { TabBar, TabBarItem } from './components/TabBar'
import { Toolbar, ToolbarButton, ToolbarSeparator } from './components/Toolbar'

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4 10.6 12 4l8 6.6V20a1 1 0 0 1-1 1h-5.2v-6.2H10.2V21H5a1 1 0 0 1-1-1v-9.4Z" />
    </svg>
  )
}
function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="11" cy="11" r="6" />
      <path d="m16 16 4 4" strokeLinecap="round" />
    </svg>
  )
}
function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="9" r="3" />
      <path d="M6.5 19c1.2-2.6 3-3.8 5.5-3.8S16.3 16.4 17.5 19" strokeLinecap="round" />
    </svg>
  )
}

function Screen() {
  const [tab, setTab] = useState('home')
  return (
    <div style={{ display: 'grid', gap: 28, justifyItems: 'start' }}>
      <Toolbar aria-label="Actions">
        <ToolbarButton aria-label="Back" icon={<span style={{ fontSize: 18 }}>‹</span>} />
        <ToolbarSeparator />
        <ToolbarButton aria-label="Share" icon={<SearchIcon />} />
        <ToolbarButton aria-label="Favorite" icon={<PersonIcon />} />
      </Toolbar>
      <GlassSurface radius="pill" elevation="float" style={{ padding: '10px 16px' }}>
        <strong>Liquid Glass</strong>
      </GlassSurface>
      <Card style={{ maxWidth: 360 }}>
        <CardHeader>
          <CardTitle>Half Dome</CardTitle>
          <CardDescription>
            Regular glass keeps the title readable. The rim still bends the valley.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Badge variant="accent">Yosemite</Badge>
        </CardContent>
        <CardFooter>
          <Button variant="prominent">Continue</Button>
          <Button>Not Now</Button>
        </CardFooter>
      </Card>
      <TabBar aria-label="Sections" value={tab} onValueChange={setTab}>
        <TabBarItem value="home" label="Home" icon={<HomeIcon />} />
        <TabBarItem value="search" label="Search" icon={<SearchIcon />} />
        <TabBarItem value="profile" label="Profile" icon={<PersonIcon />} />
      </TabBar>
    </div>
  )
}

const meta = {
  tags: ['!autodocs'],
  title: 'Overview/Liquid Glass',
  component: Screen,
} satisfies Meta<typeof Screen>

export default meta
type Story = StoryObj<typeof meta>

export const FloatingControls: Story = {}
