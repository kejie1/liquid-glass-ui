import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Fieldset, FieldsetLegend } from './Fieldset'

describe('Fieldset', () => {
  it('is a group named by its legend', () => {
    render(
      <Fieldset>
        <FieldsetLegend>收货地址</FieldsetLegend>
      </Fieldset>,
    )
    expect(screen.getByRole('group', { name: '收货地址' })).toHaveClass('lg-fieldset')
  })
})
