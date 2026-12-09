import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'

describe('Tabs', () => {
  it('switches the visible panel', async () => {
    const user = userEvent.setup()
    render(
      <Tabs defaultValue="day">
        <TabsList>
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger value="week">Week</TabsTrigger>
        </TabsList>
        <TabsContent value="day">Daily</TabsContent>
        <TabsContent value="week">Weekly</TabsContent>
      </Tabs>,
    )
    expect(screen.getByText('Daily')).toBeVisible()
    await user.click(screen.getByRole('tab', { name: 'Week' }))
    expect(screen.getByText('Weekly')).toBeVisible()
  })

  it('does not point aria-controls at a panel that is not rendered', () => {
    render(
      <Tabs defaultValue="day">
        <TabsList>
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger value="week">Week</TabsTrigger>
        </TabsList>
        <TabsContent value="day">Daily</TabsContent>
      </Tabs>,
    )
    const [day, week] = screen.getAllByRole('tab')
    const target = day.getAttribute('aria-controls')
    expect(target && document.getElementById(target)).toBeTruthy()
    expect(week).not.toHaveAttribute('aria-controls')
  })
})
