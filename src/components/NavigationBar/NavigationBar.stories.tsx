import type { Meta, StoryObj } from '@storybook/react-vite'
import { EllipsisIcon, PencilIcon, PlusIcon, ShareIcon } from '../../stories/icons'
import { SearchField } from '../SearchField'
import {
  NavigationBar,
  NavigationBarBackButton,
  NavigationBarButton,
  NavigationBarButtonGroup,
  NavigationBarGroupButton,
} from './NavigationBar'

const meta = {
  title: 'Navigation/NavigationBar',
  component: NavigationBar,
  subcomponents: { NavigationBarBackButton, NavigationBarButton },
  argTypes: {
    title: { control: 'text' },
    subtitle: { control: false },
    titleDisplay: { control: false },
    leading: { control: false },
    trailing: { control: false },
    scrollEdge: { control: false },
    headingLevel: { control: false },
  },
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

export const LargeTitle: Story = {
  render: (args) => (
    <NavigationBar
      title="Photos"
      subtitle="12,480 Items"
      titleDisplay="large"
      leading={
        <NavigationBarButton aria-label="Share">
          <ShareIcon />
        </NavigationBarButton>
      }
      trailing={
        <>
          <NavigationBarButtonGroup aria-label="Actions">
            <NavigationBarGroupButton aria-label="Add">
              <PlusIcon />
            </NavigationBarGroupButton>
            <NavigationBarGroupButton aria-label="More">
              <EllipsisIcon />
            </NavigationBarGroupButton>
          </NavigationBarButtonGroup>
        </>
      }
      {...args}
    >
      <SearchField aria-label="Search" placeholder="Search" />
    </NavigationBar>
  ),
}

export const InlineCJK: Story = {
  render: () => (
    <NavigationBar
      title="无线局域网"
      leading={<NavigationBarBackButton label="设置" />}
      trailing={<NavigationBarButton prominent>完成</NavigationBarButton>}
    />
  ),
}

export const Inline: Story = {
  render: () => (
    <NavigationBar
      title="Notes"
      subtitle="Edited just now"
      leading={<NavigationBarBackButton />}
      trailing={
        <>
          <NavigationBarButton aria-label="Edit">
            <PencilIcon />
          </NavigationBarButton>
          <NavigationBarButton prominent aria-label="Done">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          </NavigationBarButton>
        </>
      }
    />
  ),
}
