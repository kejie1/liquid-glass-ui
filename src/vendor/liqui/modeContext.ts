'use client'
import { createContext } from 'react'
import type { ResolvedGlassMode } from './mode'

/** The mode of the nearest ThemeProvider that sets one; null when none does. */
export const GlassModeContext = createContext<ResolvedGlassMode | null>(null)
