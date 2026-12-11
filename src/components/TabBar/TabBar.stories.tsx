import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { TabBar, TabBarItem } from './TabBar'

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d={path} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Demo() {
  const [value, setValue] = useState('home')
  return (
    <TabBar aria-label="Sections" value={value} onValueChange={setValue}>
      <TabBarItem value="home" label="Home" icon={<Icon path="M4 11 12 4l8 7v9H4v-9Z" />} />
      <TabBarItem
        value="search"
        label="Search"
        icon={<Icon path="M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Zm5-2 4 4" />}
      />
      <TabBarItem value="library" label="Library" icon={<Icon path="M6 4h12v16H6z" />} />
      <TabBarItem
        value="profile"
        label="Profile"
        icon={<Icon path="M12 12a3 3 0 1 0-3-3 3 3 0 0 0 3 3Zm-6 7c1.2-3 3.2-4 6-4s4.8 1 6 4" />}
      />
    </TabBar>
  )
}

const meta = {
  title: 'Navigation/TabBar',
  parameters: {
    docs: {
      description: {
        component:
          'iOS 底部标签栏：悬浮的玻璃胶囊，每项是图标加文字，选中项下有会滑动的玻璃指示。用 `TabBar` 和 `TabBarItem` 组合，受控（`value`）或非受控（`defaultValue`）都可以。',
      },
    },
  },
  component: Demo,
  subcomponents: { TabBar, TabBarItem },
} satisfies Meta<typeof Demo>

export default meta
type Story = StoryObj<typeof meta>

export const Floating: Story = {}
