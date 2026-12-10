// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './components/Button'
import { Card, CardContent, CardHeader, CardTitle } from './components/Card'
import { Calendar, DatePicker } from './components/DatePicker'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from './components/Dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/Select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/Tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './components/Table'
import { TabBar, TabBarItem } from './components/TabBar'
import { Popover, PopoverContent, PopoverTrigger } from './components/Popover'
import { Switch } from './components/Switch'
import { Slider } from './components/Slider'
import { Toaster } from './components/Toast'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './components/Tooltip'
import { ThemeProvider } from './theme'

// The library is rendered on the server (a Next.js Server Component tree is server-rendered to
// HTML): no window, no document, no matchMedia. Nothing may throw or warn.
describe('server rendering', () => {
  it('renders the whole kit without a DOM and without warnings', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    const warns = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(typeof window).toBe('undefined')
    const html = renderToString(
      <ThemeProvider accent="purple" theme="system" glass="auto">
        <TooltipProvider>
          <Button variant="prominent">Continue</Button>
          <Card>
            <CardHeader>
              <CardTitle>Card</CardTitle>
            </CardHeader>
            <CardContent>Body</CardContent>
          </Card>
          <Dialog defaultOpen>
            <DialogTrigger asChild>
              <Button>Open</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogTitle>Title</DialogTitle>
              <DialogDescription>Text</DialogDescription>
            </DialogContent>
          </Dialog>
          <Select defaultValue="a">
            <SelectTrigger aria-label="Pick">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="a">A</SelectItem>
            </SelectContent>
          </Select>
          <DatePicker aria-label="Date" defaultValue={new Date(2026, 11, 10)} />
          <Calendar today={new Date(2026, 11, 10)} defaultValue={new Date(2026, 11, 12)} />
          <Tabs defaultValue="a">
            <TabsList>
              <TabsTrigger value="a">A</TabsTrigger>
              <TabsTrigger value="b">B</TabsTrigger>
            </TabsList>
            <TabsContent value="a">One</TabsContent>
          </Tabs>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>Ada</TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <TabBar value="a" onValueChange={() => {}}>
            <TabBarItem value="a" label="A" />
          </TabBar>
          <Popover defaultOpen>
            <PopoverTrigger asChild>
              <Button>Pop</Button>
            </PopoverTrigger>
            <PopoverContent>Hi</PopoverContent>
          </Popover>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button>Tip</Button>
            </TooltipTrigger>
            <TooltipContent>Hint</TooltipContent>
          </Tooltip>
          <Switch aria-label="s" />
          <Slider aria-label="v" defaultValue={[30]} />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>,
    )
    expect(html).toContain('Continue')
    expect(html).toContain('lg-theme')
    expect(errors).not.toHaveBeenCalled()
    expect(warns).not.toHaveBeenCalled()
  })

  it('the server-safe entry loads without React or a DOM', async () => {
    const utils = await import('./utils')
    expect(utils.accentStyle('purple')).toBeTruthy()
    expect(utils.buttonVariants({ variant: 'prominent' })).toContain('lg-button-prominent')
    expect(utils.sortRows([{ a: 2 }, { a: 1 }], 'a', 'ascending')).toEqual([{ a: 1 }, { a: 2 }])
    expect(utils.paginationRange(5, 20)).toContain('gap')
    expect(utils.toISODate(new Date(2026, 11, 10))).toBe('2026-12-10')
    expect(utils.resolveGlassMode('auto')).toBe('full')
  })
})

describe('hydration-safe dates', () => {
  it('draws no "today" and no month on the server unless told which', () => {
    const empty = renderToString(<Calendar aria-label="d" />)
    expect(empty).toContain('aria-busy="true"')
    const anchored = renderToString(<Calendar aria-label="d" defaultValue="2026-12-10" />)
    expect(anchored).toContain('December 2026')
    expect(anchored).not.toContain('data-today')
    const told = renderToString(<Calendar aria-label="d" today="2026-12-10" />)
    expect(told).toContain('data-today')
  })

  it('reads YYYY-MM-DD as that local day, whatever the server time zone', () => {
    const html = renderToString(<DatePicker aria-label="Date" defaultValue="2026-12-10" />)
    expect(html).toContain('Dec 10, 2026')
  })
})
