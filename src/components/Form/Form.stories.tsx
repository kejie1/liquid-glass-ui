import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../Button'
import { Card } from '../Card'
import { Field, FieldDescription, FieldError, FieldLabel } from '../Field'
import { Input } from '../Input'
import { NumberField } from '../NumberField'
import { Form } from './Form'

const meta = { title: 'Forms/Form', component: Form } satisfies Meta
export default meta
type Story = StoryObj

function Booking({ initialErrors }: { initialErrors?: Record<string, string> }) {
  const [errors, setErrors] = useState<Record<string, string> | undefined>(initialErrors)
  return (
    <Card style={{ width: 380, padding: 24 }}>
      <Form
        aria-label="Booking"
        errors={errors}
        onSubmit={(event) => {
          event.preventDefault()
          setErrors({ email: 'This email is already registered.', guests: '最多可入住 8 人。' })
        }}
        style={{ display: 'grid', gap: 20 }}
      >
        <Field name="email" required>
          <FieldLabel>Email</FieldLabel>
          <Input type="email" defaultValue="tim@apple.com" />
          <FieldError />
        </Field>
        <Field name="guests">
          <FieldLabel>入住人数</FieldLabel>
          <NumberField defaultValue={9} min={1} />
          <FieldDescription>含儿童。</FieldDescription>
          <FieldError />
        </Field>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="prominent" type="submit">
            预订 Book
          </Button>
        </div>
      </Form>
    </Card>
  )
}

export const Default: Story = { render: () => <Booking /> }
export const ServerErrors: Story = {
  render: () => (
    <Booking
      initialErrors={{ email: 'This email is already registered.', guests: '最多可入住 8 人。' }}
    />
  ),
}
