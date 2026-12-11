// The caller's className and style reach the component's own element and come after the
// library's classes, now that the components join classes with cx() (clsx, no tailwind-merge).
// The public cn() still resolves Tailwind conflicts for the caller's markup.
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { cn } from './lib/cn'
import { cx } from './lib/cx'
import { Badge } from './components/Badge'
import { Button, buttonVariants } from './components/Button'
import { Card, CardContent } from './components/Card'
import { GlassSurface } from './components/GlassSurface'
import { Input } from './components/Input'
import { Table, TableBody, TableCell, TableRow } from './components/Table'
import { Dialog, DialogContent, DialogTitle } from './components/Dialog'

const lastClass = (el: Element) => el.className.split(/\s+/).filter(Boolean).at(-1)

describe('cx', () => {
  it('joins like clsx, keeps order and drops duplicates', () => {
    expect(
      cx('lg-a', false, null, undefined, { 'lg-b': true, 'lg-c': false }, ['lg-d'], 'lg-a  user'),
    ).toBe('lg-a lg-b lg-d user')
    expect(cx()).toBe('')
    expect(cx('one')).toBe('one')
  })
})

describe('cn (public)', () => {
  it('still resolves Tailwind conflicts, last one wins', () => {
    // Built from parts so Tailwind's source scan does not add these utilities to styles.css.
    const [px2, py1, px4] = ['px', 'py', 'px'].map((p, i) => `${p}-${[2, 1, 4][i]}`)
    expect(cn(`${px2} ${py1}`, px4)).toBe(`${py1} ${px4}`)
    expect(cn('text-label', false, 'text-accent')).toBe('text-accent')
  })
})

describe('className overrides', () => {
  it('Button: the caller class and style land on the button, after the variant classes', () => {
    render(
      <Button variant="prominent" className="my-btn" style={{ minWidth: 200 }}>
        Go
      </Button>,
    )
    const el = screen.getByRole('button', { name: 'Go' })
    expect(el).toHaveClass('lg-button', 'lg-button-prominent', 'my-btn')
    expect(lastClass(el)).toBe('my-btn')
    expect(el).toHaveStyle({ minWidth: '200px' })
  })

  it('buttonVariants with a className, for links styled as buttons', () => {
    const cls = cx(buttonVariants({ variant: 'tinted', size: 'sm' }), 'my-cta')
    expect(cls.split(' ')).toEqual(expect.arrayContaining(['lg-button', 'lg-button-tinted']))
    expect(cls.endsWith('my-cta')).toBe(true)
  })

  it('Badge, Card, Input, GlassSurface', () => {
    render(
      <>
        <Badge className="my-badge">New</Badge>
        <Card className="my-card" data-testid="card">
          <CardContent className="my-content">Body</CardContent>
        </Card>
        <Input aria-label="Name" className="my-input" />
        <GlassSurface className="my-glass" data-testid="glass">
          Glass
        </GlassSurface>
      </>,
    )
    expect(lastClass(screen.getByText('New').closest('.my-badge')!)).toBe('my-badge')
    expect(lastClass(screen.getByTestId('card'))).toBe('my-card')
    expect(lastClass(screen.getByText('Body'))).toBe('my-content')
    expect(screen.getByRole('textbox', { name: 'Name' }).closest('.my-input')).not.toBeNull()
    expect(screen.getByTestId('glass').closest('.my-glass')).not.toBeNull()
  })

  it('Table and Dialog parts', () => {
    render(
      <>
        <Table aria-label="T" className="my-table">
          <TableBody>
            <TableRow className="my-row">
              <TableCell className="my-cell">A</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <Dialog open>
          <DialogContent className="my-dialog">
            <DialogTitle>Title</DialogTitle>
          </DialogContent>
        </Dialog>
      </>,
    )
    expect(document.querySelector('.my-table')).not.toBeNull()
    expect(lastClass(screen.getByText('A'))).toBe('my-cell')
    expect(lastClass(screen.getByText('A').closest('tr')!)).toBe('my-row')
    expect(document.querySelector('.my-dialog')).not.toBeNull()
  })
})
