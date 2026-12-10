'use client'
/* Adapted from @liqui-design/glass
 * https://github.com/leefanv/liqui-design
 * Copyright (c) 2026 Fan Li
 * SPDX-License-Identifier: MIT
 */
import { createContext, useContext } from 'react'
import type { GlassFinish, GlassLighting, GlassMaterial, GlassProfile } from './LiquiGlass'

export interface LiquiGlassTheme extends Partial<GlassLighting> {
  material: GlassMaterial
  profile: GlassProfile
  finish: GlassFinish
  frost: number
  specular: number
  dispersion: number
  saturation: number
  radiusScale: number
  refractionScale: number
  bezelScale: number
  blurScale: number
}

/** Classic optics from liqui, tuned against Apple's control-center glass. */
export const defaultGlassTheme: LiquiGlassTheme = {
  material: 'auto',
  profile: 'squircle',
  finish: 'classic',
  frost: 0.54,
  specular: 0.85,
  dispersion: 0,
  saturation: 1.7,
  radiusScale: 1,
  refractionScale: 1,
  bezelScale: 1,
  blurScale: 1,
}

const GlassThemeContext = createContext<LiquiGlassTheme>(defaultGlassTheme)

export function useGlassTheme() {
  return useContext(GlassThemeContext)
}
