import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/Card'
import { Slider } from './components/Slider'
import { Switch } from './components/Switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/Tabs'
import { Toolbar, ToolbarButton, ToolbarSeparator } from './components/Toolbar'
import { HeartIcon, PlusIcon, ShareIcon } from './stories/icons'

/**
 * The scene `scripts/hero-motion.mjs` films for the animation in the README: a settings card on
 * the wallpaper whose switch, slider and segmented control are driven by a scripted pointer. It is
 * not a component page, so it opts out of Autodocs.
 */
const meta = {
  tags: ['!autodocs'],
  title: 'Overview/Motion',
  parameters: { layout: 'fullscreen' },
} satisfies Meta
export default meta
type Story = StoryObj

function Scene() {
  const [offline, setOffline] = useState(false)
  const [distance, setDistance] = useState([30])
  return (
    <div
      style={{
        width: 720,
        height: 560,
        display: 'grid',
        placeContent: 'center',
        justifyItems: 'center',
        gap: 28,
        boxSizing: 'border-box',
      }}
    >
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
      <Card style={{ width: 460 }}>
        <CardHeader>
          <CardTitle>Half Dome</CardTitle>
          <CardDescription>Glass that bends the light behind it.</CardDescription>
        </CardHeader>
        <CardContent>
          <div style={{ display: 'grid', gap: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 600 }}>Offline maps</span>
              <Switch aria-label="Offline maps" checked={offline} onCheckedChange={setOffline} />
            </div>
            <div style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                <span>Distance</span>
                <span style={{ fontWeight: 400, opacity: 0.7 }}>{distance[0]} miles</span>
              </div>
              <Slider
                aria-label="Distance"
                style={{ width: '100%' }}
                min={0}
                max={100}
                value={distance}
                onValueChange={setDistance}
              />
            </div>
            <Tabs defaultValue="day" style={{ display: 'flex', justifyContent: 'center' }}>
              <TabsList aria-label="Range">
                <TabsTrigger value="day">Day</TabsTrigger>
                <TabsTrigger value="week">Week</TabsTrigger>
                <TabsTrigger value="month">Month</TabsTrigger>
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

export const Showcase: Story = {
  render: () => (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <Scene />
    </div>
  ),
}
