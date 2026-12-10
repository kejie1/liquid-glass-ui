'use client'
import { useEffect, useLayoutEffect } from 'react'

/**
 * `useLayoutEffect` on the client, `useEffect` on the server: React 18 warns when a layout effect
 * is rendered on the server (React 19 no longer does, but the library supports both).
 */
export const useIsomorphicLayoutEffect =
  typeof document === 'undefined' ? useEffect : useLayoutEffect
