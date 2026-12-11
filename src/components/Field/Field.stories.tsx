import type { Meta, StoryObj } from '@storybook/react-vite'
import { Input } from '../Input'
import { NumberField } from '../NumberField'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../Select'
import { Textarea } from '../Textarea'
import { Field, FieldDescription, FieldError, FieldLabel } from './Field'

const meta = {
  title: 'Forms/Field',
  component: Field,
  decorators: [
    (Story) => (
      <div style={{ width: 360, display: 'grid', gap: 22 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta
export default meta
type Story = StoryObj

export const States: Story = {
  render: () => (
    <>
      <Field required>
        <FieldLabel>Email</FieldLabel>
        <Input type="email" placeholder="name@example.com" />
        <FieldDescription>We only use it for trip updates.</FieldDescription>
      </Field>
      <Field invalid error="密码至少需要 8 个字符。">
        <FieldLabel>密码</FieldLabel>
        <Input type="password" defaultValue="1234" />
        <FieldError />
      </Field>
      <Field disabled>
        <FieldLabel>Member ID</FieldLabel>
        <Input defaultValue="LG-2048" />
      </Field>
    </>
  ),
}

export const Controls: Story = {
  render: () => (
    <>
      <Field>
        <FieldLabel>人数 Guests</FieldLabel>
        <NumberField defaultValue={2} min={1} max={8} />
      </Field>
      <Field>
        <FieldLabel>Room</FieldLabel>
        <Select defaultValue="king">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="king">King</SelectItem>
            <SelectItem value="twin">Twin</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>备注</FieldLabel>
        <Textarea placeholder="有什么需要告诉我们的？" />
        <FieldDescription>Optional.</FieldDescription>
      </Field>
    </>
  ),
}
