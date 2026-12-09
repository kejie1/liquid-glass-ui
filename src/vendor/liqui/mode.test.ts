import { describe, expect, it } from 'vitest'
import { detectGlassMode, resolveGlassMode } from './mode'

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
