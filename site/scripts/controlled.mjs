/**
 * Controlled examples for the components that hold a value or an open state, written under
 * Usage on their pages (the stories show the uncontrolled `default*` form). Each one is a
 * whole file someone can paste: `npm run check:examples` typechecks them with the rest.
 * Keyed by the component folder in src/components.
 */
export const CONTROLLED = {
  Switch: {
    en: 'Uncontrolled with `defaultChecked`; controlled with `checked` and `onCheckedChange`:',
    zh: '非受控用 `defaultChecked`；受控用 `checked` 和 `onCheckedChange`：',
    code: `import { useState } from 'react'
import { Switch } from 'liquid-glass-elements'

export function WifiSwitch() {
  const [on, setOn] = useState(true)
  return <Switch label="Wi-Fi" checked={on} onCheckedChange={setOn} />
}`,
  },
  Checkbox: {
    en: 'Uncontrolled with `defaultChecked`; controlled with `checked` and `onCheckedChange` (the value can also be `"indeterminate"`):',
    zh: '非受控用 `defaultChecked`；受控用 `checked` 和 `onCheckedChange`（值也可能是 `"indeterminate"`）：',
    code: `import { useState } from 'react'
import { Checkbox } from 'liquid-glass-elements'

export function NotesCheckbox() {
  const [checked, setChecked] = useState<boolean | 'indeterminate'>(false)
  return <Checkbox label="Include trail notes" checked={checked} onCheckedChange={setChecked} />
}`,
  },
  Toggle: {
    en: 'Uncontrolled with `defaultPressed`; controlled with `pressed` and `onPressedChange`:',
    zh: '非受控用 `defaultPressed`；受控用 `pressed` 和 `onPressedChange`：',
    code: `import { useState } from 'react'
import { Toggle } from 'liquid-glass-elements'

export function FavoriteToggle() {
  const [pressed, setPressed] = useState(false)
  return (
    <Toggle pressed={pressed} onPressedChange={setPressed}>
      {pressed ? 'Saved' : 'Save'}
    </Toggle>
  )
}`,
  },
  Slider: {
    en: 'The value is an array (one number, or two for a range). Uncontrolled with `defaultValue`; controlled with `value` and `onValueChange`:',
    zh: '值是数组（一个数，范围滑块是两个）。非受控用 `defaultValue`；受控用 `value` 和 `onValueChange`：',
    code: `import { useState } from 'react'
import { Slider } from 'liquid-glass-elements'

export function VolumeSlider() {
  const [volume, setVolume] = useState([40])
  return <Slider aria-label="Volume" value={volume} onValueChange={setVolume} />
}`,
  },
  Select: {
    en: 'Uncontrolled with `defaultValue`; controlled with `value` and `onValueChange`:',
    zh: '非受控用 `defaultValue`；受控用 `value` 和 `onValueChange`：',
    code: `import { useState } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'liquid-glass-elements'

export function FruitSelect() {
  const [fruit, setFruit] = useState('apple')
  return (
    <Select value={fruit} onValueChange={setFruit}>
      <SelectTrigger aria-label="Fruit">
        <SelectValue placeholder="Choose" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="pear">Pear</SelectItem>
        <SelectItem value="plum">Plum</SelectItem>
      </SelectContent>
    </Select>
  )
}`,
  },
  RadioGroup: {
    en: 'Uncontrolled with `defaultValue`; controlled with `value` and `onValueChange`:',
    zh: '非受控用 `defaultValue`；受控用 `value` 和 `onValueChange`：',
    code: `import { useState } from 'react'
import { RadioGroup, RadioGroupItem } from 'liquid-glass-elements'

export function RoutePicker() {
  const [route, setRoute] = useState('drive')
  return (
    <RadioGroup aria-label="Route" value={route} onValueChange={setRoute}>
      <RadioGroupItem value="drive" label="Drive" />
      <RadioGroupItem value="transit" label="Transit" />
      <RadioGroupItem value="walk" label="Walk" />
    </RadioGroup>
  )
}`,
  },
  Tabs: {
    en: 'Uncontrolled with `defaultValue`; controlled with `value` and `onValueChange`:',
    zh: '非受控用 `defaultValue`；受控用 `value` 和 `onValueChange`：',
    code: `import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'liquid-glass-elements'

export function RangeTabs() {
  const [range, setRange] = useState('day')
  return (
    <Tabs value={range} onValueChange={setRange}>
      <TabsList aria-label="Range">
        <TabsTrigger value="day">Day</TabsTrigger>
        <TabsTrigger value="week">Week</TabsTrigger>
      </TabsList>
      <TabsContent value="day">Today’s route</TabsContent>
      <TabsContent value="week">This week</TabsContent>
    </Tabs>
  )
}`,
  },
  ToggleGroup: {
    en: 'Uncontrolled with `defaultValue`; controlled with `value` and `onValueChange` (a string for `type="single"`, an array for `type="multiple"`; with `"single"`, clicking the selected item clears it to `""`):',
    zh: '非受控用 `defaultValue`；受控用 `value` 和 `onValueChange`（`type="single"` 是字符串，`type="multiple"` 是数组；`"single"` 下再点一次已选项会清成 `""`）：',
    code: `import { useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from 'liquid-glass-elements'

export function AlignmentGroup() {
  const [align, setAlign] = useState('center')
  return (
    <ToggleGroup type="single" aria-label="Alignment" value={align} onValueChange={setAlign}>
      <ToggleGroupItem value="left">Left</ToggleGroupItem>
      <ToggleGroupItem value="center">Center</ToggleGroupItem>
      <ToggleGroupItem value="right">Right</ToggleGroupItem>
    </ToggleGroup>
  )
}`,
  },
  Accordion: {
    en: 'Uncontrolled with `defaultValue`; controlled with `value` and `onValueChange` (a string for `type="single"`, an array for `type="multiple"`):',
    zh: '非受控用 `defaultValue`；受控用 `value` 和 `onValueChange`（`type="single"` 是字符串，`type="multiple"` 是数组）：',
    code: `import { useState } from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from 'liquid-glass-elements'

export function ParkInfo() {
  const [open, setOpen] = useState<string[]>(['hours'])
  return (
    <Accordion type="multiple" value={open} onValueChange={setOpen}>
      <AccordionItem value="hours">
        <AccordionTrigger>Opening Hours</AccordionTrigger>
        <AccordionContent>Open all year, 24 hours a day.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="fees">
        <AccordionTrigger>Entrance Fees</AccordionTrigger>
        <AccordionContent>$35 per vehicle, valid for seven days.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}`,
  },
  Dialog: {
    en: 'Without props it opens from `DialogTrigger` on its own. To open it from code (after a request, say), control it with `open` and `onOpenChange`:',
    zh: '不传 props 时由 `DialogTrigger` 自己打开。要在代码里打开它（比如请求结束后），用 `open` 和 `onOpenChange` 受控：',
    code: `import { useState } from 'react'
import {
  Button,
  Dialog,
  DialogAction,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from 'liquid-glass-elements'

export function DeleteWaypoint() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Delete Waypoint
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Waypoint?</DialogTitle>
            <DialogDescription>This can’t be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogAction>Cancel</DialogAction>
            <DialogAction tone="destructive">Delete</DialogAction>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}`,
  },
  Input: {
    en: 'A native `<input>` underneath: uncontrolled with `defaultValue`, or controlled with `value` and `onChange`. It forwards its `ref`, so form libraries such as react-hook-form can `register()` it.',
    zh: '底层是原生 `<input>`：非受控用 `defaultValue`，受控用 `value` 和 `onChange`。它会转发 `ref`，所以 react-hook-form 这类表单库可以直接 `register()`。',
    code: `import { useState } from 'react'
import { Input } from 'liquid-glass-elements'

export function SearchInput() {
  const [query, setQuery] = useState('')
  return (
    <Input
      aria-label="Search"
      placeholder="Search"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
    />
  )
}`,
  },
}
