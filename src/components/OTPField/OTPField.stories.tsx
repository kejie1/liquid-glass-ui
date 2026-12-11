import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useRef } from 'react'
import { Field, FieldDescription, FieldError, FieldLabel } from '../Field'
import { OTPField } from './OTPField'

const meta = {
  title: 'Forms/OTPField',
  component: OTPField,
  argTypes: {
    length: { control: 'number' },
    value: { control: false },
    defaultValue: { control: false },
    onValueChange: { control: false },
    onComplete: { control: false },
    mode: { control: false },
    groupSize: { control: false },
  },
} satisfies Meta
export default meta
type Story = StoryObj

function Focused({ value }: { value: string }) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => ref.current?.focus(), [])
  return <OTPField ref={ref} aria-label="Code" defaultValue={value} />
}

export const Empty: Story = { render: (args) => <OTPField aria-label="Code" {...args} /> }
export const Typing: Story = { render: () => <Focused value="482" /> }
export const InFieldCJK: Story = {
  render: () => (
    <Field invalid error="验证码不正确，请重试。">
      <FieldLabel>短信验证码</FieldLabel>
      <OTPField defaultValue="000000" />
      <FieldDescription>已发送至 138 **** 0000</FieldDescription>
      <FieldError />
    </Field>
  ),
}
export const FourAlphanumeric: Story = {
  render: () => <OTPField aria-label="Code" length={4} mode="alphanumeric" defaultValue="A7" />,
}
