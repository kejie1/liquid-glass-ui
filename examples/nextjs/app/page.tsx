// A Server Component: no "use client" here. Every component below is a client component of the
// library, imported directly. Day values are 'YYYY-MM-DD' strings, so the server and the
// browser agree on the day whatever their time zones.
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  DatePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from 'liquid-glass-elements'
// Plain functions and data, usable on the server.
import { buttonVariants, sortRows } from 'liquid-glass-elements/utils'
import { Interactive } from './interactive'

const people = [
  { name: 'Grace', role: 'Admiral' },
  { name: 'Ada', role: 'Analyst' },
  { name: 'Linus', role: 'Kernel' },
]

export default function Page() {
  const rows = sortRows(people, 'name', 'ascending')
  return (
    <main
      style={{ maxWidth: 720, margin: '0 auto', padding: '48px 20px', display: 'grid', gap: 24 }}
    >
      <h1 style={{ margin: 0, fontSize: 34, color: 'white' }}>Liquid Glass UI in Next.js</h1>

      <section style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <Button variant="prominent">Continue</Button>
        <Button>Cancel</Button>
        <a
          className={buttonVariants({ variant: 'tinted' })}
          href="https://kejie1.github.io/liquid-glass-ui/"
        >
          Docs
        </a>
        <Dialog>
          <DialogTrigger asChild>
            <Button>Open dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>Hello from the server</DialogTitle>
            <DialogDescription>This dialog was declared in a Server Component.</DialogDescription>
          </DialogContent>
        </Dialog>
      </section>

      <section style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Select defaultValue="apple">
          <SelectTrigger aria-label="Fruit" style={{ width: 180 }}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="pear">Pear</SelectItem>
          </SelectContent>
        </Select>
        <DatePicker aria-label="Date" defaultValue="2026-12-10" locale="en-US" />
        {/* With a time zone the text is the same whatever zone the server and the browser are in. */}
        <DatePicker
          aria-label="Meeting in New York"
          timeZone="America/New_York"
          withTime
          defaultValue="2026-12-10T00:30:00Z"
          locale="en-US"
        />
        <DatePicker
          aria-label="Launch in Kiritimati"
          timeZone="Pacific/Kiritimati"
          withTime
          defaultValue="2026-12-10T09:30"
          locale="en-US"
        />
        <DatePicker
          aria-label="Today in Kiritimati"
          timeZone="Pacific/Kiritimati"
          placeholder="Today in Kiritimati"
          locale="en-US"
        />
      </section>

      <Tabs defaultValue="people">
        <TabsList>
          <TabsTrigger value="people">People</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
        </TabsList>
        <TabsContent value="people">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((p) => (
                <TableRow key={p.name}>
                  <TableCell>{p.name}</TableCell>
                  <TableCell>{p.role}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsContent>
        <TabsContent value="about">Rendered on the server, hydrated in the browser.</TabsContent>
      </Tabs>

      <Interactive />
    </main>
  )
}
