'use client'
import { useCallback, useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'

const FIRST_DELAY = 400
const INTERVAL = 70

/**
 * Press-and-hold repeat for stepper buttons: one step on press, then a steady repeat after a
 * pause, until the pointer is released anywhere. Keyboard activation (click with detail 0)
 * steps once.
 */
export function useAutoRepeat(action: () => void) {
  const latest = useRef(action)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    latest.current = action
  })

  const stop = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
  }, [])

  useEffect(() => stop, [stop])

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || event.currentTarget.hasAttribute('disabled')) return
    event.preventDefault()
    stop()
    latest.current()
    const tick = (delay: number) => {
      timer.current = setTimeout(() => {
        latest.current()
        tick(INTERVAL)
      }, delay)
    }
    tick(FIRST_DELAY)
    window.addEventListener('pointerup', stop, { once: true })
    window.addEventListener('pointercancel', stop, { once: true })
  }

  const onClick = (event: MouseEvent<HTMLElement>) => {
    // Pointer presses already stepped in onPointerDown; only keyboard clicks step here.
    if (event.detail === 0) latest.current()
  }

  return { onPointerDown, onPointerLeave: stop, onClick }
}
