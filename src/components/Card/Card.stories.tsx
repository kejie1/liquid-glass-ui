import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card'

const meta = {
  title: 'Layout/Card',
  component: Card,
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Widget: Story = {
  render: (args) => (
    <Card style={{ maxWidth: 360 }} {...args}>
      <CardHeader>
        <CardTitle>Half Dome</CardTitle>
        <CardDescription>
          A grouped glass surface, the way a widget sits over a photo.
        </CardDescription>
      </CardHeader>
      <CardContent>12 miles · moderate</CardContent>
      <CardFooter>
        <Button variant="prominent">Start</Button>
        <Button variant="plain">Details</Button>
      </CardFooter>
    </Card>
  ),
}
