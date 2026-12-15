import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { AirplaneGlyph, BellGlyph, GearGlyph, MoonGlyph, WifiGlyph } from '../../stories/icons'
import { Switch } from '../Switch'
import { List, ListItem, ListSection } from './List'

const meta = {
  title: 'Content/List',
  component: List,
  subcomponents: { ListItem, ListSection },
  decorators: [
    (Story) => (
      <div style={{ width: 402 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta
export default meta
type Story = StoryObj

const noop = () => {}

/** A single choice: the check follows the row you tap. */
function AppearanceChoices() {
  const [mode, setMode] = useState('Automatic')
  return (
    <>
      {['Automatic', 'Light', 'Dark'].map((option) => (
        <ListItem
          key={option}
          accessory={mode === option ? 'check' : undefined}
          aria-pressed={mode === option}
          onClick={() => setMode(option)}
        >
          {option}
        </ListItem>
      ))}
    </>
  )
}

export const Settings: Story = {
  render: (args) => (
    <List {...args}>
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
      </ListSection>
      <ListSection
        header="Appearance"
        footer="Dark Mode follows sunset and sunrise when Automatic is on."
      >
        <AppearanceChoices />
      </ListSection>
      <ListSection>
        <ListItem
          subtitle="iOS 26.2 · Up to date"
          icon={<GearGlyph />}
          iconColor="#8e8e93"
          accessory="chevron"
          href="#"
        >
          Software Update
        </ListItem>
        <ListItem tone="destructive" onClick={noop}>
          Sign Out
        </ListItem>
      </ListSection>
    </List>
  ),
}

export const CJK: Story = {
  render: () => (
    <List>
      <ListSection header="专注模式">
        <ListItem
          icon={<MoonGlyph />}
          iconColor="#5e5ce6"
          detail="22:00–07:00"
          accessory="chevron"
          onClick={noop}
        >
          睡眠
        </ListItem>
        <ListItem
          icon={<BellGlyph />}
          iconColor="#ff3b30"
          accessory={<Switch aria-label="允许通知" defaultChecked />}
        >
          允许通知
        </ListItem>
        <ListItem subtitle="无法更改，由管理员设置" disabled onClick={noop} accessory="chevron">
          工作模式
        </ListItem>
      </ListSection>
      <ListSection footer="开启后，来自重复来电的电话将不会被静音。">
        <ListItem tone="accent" onClick={noop}>
          添加时间表…
        </ListItem>
      </ListSection>
    </List>
  ),
}
