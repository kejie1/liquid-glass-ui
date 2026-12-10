'use client'
import * as SliderPrimitive from '@radix-ui/react-slider'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { cn } from '../../lib/cn'

export interface SliderProps extends ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  /** Accessible name for the thumbs: one string for all of them, or one per thumb. */
  thumbLabel?: string | string[]
}

/**
 * iOS 26 slider: a flat track in the content layer, an accent fill, and a white capsule knob
 * that swells into a clear lens while it is held.
 */
export const Slider = forwardRef<HTMLSpanElement, SliderProps>(function Slider(
  { className, thumbLabel, value, defaultValue, ...props },
  ref,
) {
  const count = (value ?? defaultValue ?? [0]).length
  const rootLabel = props['aria-label']
  const labels = Array.isArray(thumbLabel)
    ? thumbLabel
    : Array.from({ length: count }, () => thumbLabel ?? rootLabel)
  return (
    <SliderPrimitive.Root
      ref={ref}
      className={cn('lg-slider', className)}
      value={value}
      defaultValue={defaultValue}
      {...props}
    >
      <SliderPrimitive.Track className="lg-slider-track">
        <SliderPrimitive.Range className="lg-slider-range" />
      </SliderPrimitive.Track>
      {Array.from({ length: count }, (_, index) => (
        <SliderPrimitive.Thumb key={index} className="lg-slider-thumb" aria-label={labels[index]} />
      ))}
    </SliderPrimitive.Root>
  )
})
