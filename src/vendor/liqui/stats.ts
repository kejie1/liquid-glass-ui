/**
 * Counters for the glass engine's expensive work, read by the performance measurements
 * (`npm run perf`). Plain number increments, always on; nothing is exposed unless the page
 * opts in with `window.__LQ_PERF__ = true` before the library loads, in which case
 * `window.__lqGlassStats()` returns a snapshot.
 */
export const glassStats = {
  /** Image sets (map + two speculars) rendered, and the time spent, in ms. */
  images: 0,
  imageMs: 0,
  mapMs: 0,
  specularMs: 0,
  imageCacheHits: 0,
  /** Pixels actually evaluated by the field function (map + speculars). */
  fieldSamples: 0,
  /** <filter> nodes created, and requests served by an existing one. */
  filters: 0,
  filterHits: 0,
  /** Size observations (ResizeObserver callbacks plus the first measure) and real changes. */
  measures: 0,
  sizeChanges: 0,
  /** Copy-tier position measurements. */
  copyMeasures: 0,
  /** performance.now() when the last image set finished. */
  lastImageAt: 0,
}

type Probe = () => Record<string, number>
const probes: Probe[] = []

/** Modules that own caches register a probe for their current sizes. */
export function registerStatsProbe(probe: Probe) {
  probes.push(probe)
}

declare global {
  interface Window {
    __LQ_PERF__?: boolean
    __lqGlassStats?: () => Record<string, number>
  }
}

if (typeof window !== 'undefined' && window.__LQ_PERF__) {
  window.__lqGlassStats = () => Object.assign({}, glassStats, ...probes.map((p) => p()))
}
