import { describe, expect, it, vi } from 'vitest'
import {
  detectGlassMode,
  reducedTransparencySnapshot,
  resolveGlassMode,
  subscribeReducedTransparency,
} from './mode'

describe('detectGlassMode', () => {
  it('draws everything when nothing is known', () => {
    expect(detectGlassMode({})).toBe('full')
  })

  it('goes solid when the system asks for reduced transparency', () => {
    expect(detectGlassMode({ reducedTransparency: true, cores: 16, memory: 8 })).toBe('off')
  })

  it('goes lite for Save-Data', () => {
    expect(detectGlassMode({ saveData: true, cores: 12, memory: 8 })).toBe('lite')
  })

  it('goes lite on very small hardware, from either signal alone', () => {
    expect(detectGlassMode({ cores: 2 })).toBe('lite')
    expect(detectGlassMode({ memory: 2, cores: 8 })).toBe('lite')
  })

  it('needs two signals for a four-core device', () => {
    expect(detectGlassMode({ cores: 4 })).toBe('full')
    expect(detectGlassMode({ cores: 4, memory: 8 })).toBe('full')
    expect(detectGlassMode({ cores: 4, memory: 4 })).toBe('lite')
    expect(detectGlassMode({ cores: 4, touchOnly: true, smallScreen: true })).toBe('lite')
    expect(detectGlassMode({ cores: 4, touchOnly: true, smallScreen: false })).toBe('full')
  })

  it('leaves capable phones on full', () => {
    expect(detectGlassMode({ cores: 8, memory: 8, touchOnly: true, smallScreen: true })).toBe(
      'full',
    )
    // Memory alone (4 GB, many cores) is not enough.
    expect(detectGlassMode({ cores: 8, memory: 4 })).toBe('full')
  })
})

describe('resolveGlassMode', () => {
  it('passes explicit modes through', () => {
    expect(resolveGlassMode('full')).toBe('full')
    expect(resolveGlassMode('lite')).toBe('lite')
    expect(resolveGlassMode('off')).toBe('off')
  })

  it('detects for auto', () => {
    expect(resolveGlassMode('auto', { cores: 2 })).toBe('lite')
    expect(resolveGlassMode('auto', {})).toBe('full')
  })

  it('treats unknown values as full', () => {
    expect(resolveGlassMode(undefined)).toBe('full')
    expect(resolveGlassMode(null)).toBe('full')
    expect(resolveGlassMode('fancy')).toBe('full')
  })
})

describe('reduced transparency store', () => {
  function mockMedia(initial: boolean) {
    const listeners = new Set<() => void>()
    const list = {
      matches: initial,
      media: '',
      addEventListener: (_: string, fn: () => void) => listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
    }
    const spy = vi.spyOn(window, 'matchMedia').mockImplementation(() => list as never)
    return {
      set(value: boolean) {
        list.matches = value
        listeners.forEach((fn) => fn())
      },
      listeners,
      restore: () => spy.mockRestore(),
    }
  }

  it('reads the media query and tells every subscriber when it changes', () => {
    const media = mockMedia(false)
    const a = vi.fn()
    const b = vi.fn()
    const offA = subscribeReducedTransparency(a)
    const offB = subscribeReducedTransparency(b)
    expect(reducedTransparencySnapshot()).toBe(false)
    media.set(true)
    expect(reducedTransparencySnapshot()).toBe(true)
    expect(a).toHaveBeenCalledTimes(1)
    expect(b).toHaveBeenCalledTimes(1)
    // One shared media query list, released with the last subscriber.
    expect(media.listeners.size).toBe(1)
    offA()
    expect(media.listeners.size).toBe(1)
    offB()
    expect(media.listeners.size).toBe(0)
    media.restore()
  })
})
