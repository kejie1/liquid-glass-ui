export interface ManifestFile {
  path: string
  target: string
}
export interface ManifestItem {
  name: string
  kind: 'core' | 'component' | 'lib' | 'theme'
  provides?: string[]
  files: ManifestFile[]
  deps: string[]
  npm: Record<string, string>
}
export interface Manifest {
  name: string
  version: string
  repository: string
  peerDependencies: Record<string, string>
  /** The one stylesheet `init` writes: its target and the repository CSS files it is built from. */
  styles?: { entry: string; sources: string[] }
  items: Record<string, ManifestItem>
}
export interface TransformOptions {
  alias?: string
  version?: string
  ref?: string
}
export const DEFAULT_DIR: string
export function specifiers(code: string): string[]
export function targetOf(repoPath: string): string
export function resolveRepoPath(from: string, spec: string, known: Set<string>): string | null
export function rewriteImports(
  code: string,
  repoPath: string,
  known: Set<string>,
  options?: TransformOptions,
): string
export function banner(repoPath: string, options?: TransformOptions): string
export function transformFile(
  code: string,
  repoPath: string,
  known: Set<string>,
  options?: TransformOptions,
): string
export function stripStyleImports(code: string): string
export function normalizeName(name: string): string
export function resolveItems(
  manifest: Manifest,
  names: string[],
): { items: ManifestItem[]; missing: string[] }
export function npmDeps(items: ManifestItem[]): Record<string, string>
export const LEGACY_STYLES_START: string
export const LEGACY_STYLES_END: string
export function buildStylesheet(
  sources: { path: string; code: string }[],
  options?: { version?: string; ref?: string },
): string
