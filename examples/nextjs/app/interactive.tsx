'use client'
// Event handlers and state need a client component of your own.
import { useState } from 'react'
import { Button, DatePicker, toast, Toaster, useTheme } from 'liquid-glass-elements'

export function Interactive() {
  const [day, setDay] = useState<Date | null>(null)
  const [iso, setIso] = useState('')
  const { theme, setTheme } = useTheme()
  return (
    <section style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
      <DatePicker
        aria-label="Pick a day"
        value={day}
        onValueChange={setDay}
        placeholder="Pick a day"
      />
      <DatePicker
        aria-label="Zoned day"
        timeZone="Asia/Kolkata"
        withTime
        defaultTime="09:30"
        placeholder="Zoned"
        onValueChange={(_, details) => setIso(details.iso ?? '')}
      />
      <span style={{ color: 'white' }} data-testid="zoned-iso">
        {iso || 'nothing zoned'}
      </span>
      <Button onClick={() => toast('Saved')}>Toast</Button>
      <span style={{ color: 'white' }} data-testid="picked">
        {day ? day.toDateString() : 'nothing picked'}
      </span>
      <Button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
        {theme === 'dark' ? 'Light' : 'Dark'} mode
      </Button>
      <Toaster />
    </section>
  )
}
