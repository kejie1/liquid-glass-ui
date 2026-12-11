export interface ManifestFile {
  path: string
  target: string
}
export interface ManifestItem {
  name: string
  kind: 'core' | 'component' | 'lib' | 'css'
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
  /** The generated styles entry and the cascade order of the stylesheets it may import. */
  styles?: { entry: string; order: string[] }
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
export function normalizeName(name: string): string
export function resolveItems(
  manifest: Manifest,
  names: string[],
): { items: ManifestItem[]; missing: string[] }
export function npmDeps(items: ManifestItem[]): Record<string, string>
export const STYLES_START: string
export const STYLES_END: string
export function stylesBlock(manifest: Manifest, has: (target: string) => boolean): string
export function stylesEntry(
  manifest: Manifest,
  has: (target: string) => boolean,
  current: string | null,
): string
