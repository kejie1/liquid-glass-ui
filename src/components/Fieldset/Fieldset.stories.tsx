import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field, FieldLabel } from '../Field'
import { Input } from '../Input'
import { Fieldset, FieldsetLegend } from './Fieldset'

const meta = { title: 'Forms/Fieldset', component: Fieldset } satisfies Meta
export default meta
type Story = StoryObj

export const Address: Story = {
  render: (args) => (
    <Fieldset style={{ width: 380 }} {...args}>
      <FieldsetLegend>收货地址 Shipping</FieldsetLegend>
      <Field>
        <FieldLabel>Street</FieldLabel>
        <Input defaultValue="1 Infinite Loop" />
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 12 }}>
        <Field>
          <FieldLabel>城市</FieldLabel>
          <Input defaultValue="库比蒂诺" />
        </Field>
        <Field>
          <FieldLabel>ZIP</FieldLabel>
          <Input defaultValue="95014" inputMode="numeric" />
        </Field>
      </div>
    </Fieldset>
  ),
}
