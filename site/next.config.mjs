import { fileURLToPath } from 'node:url'
import { createMDX } from 'fumadocs-mdx/next'

const repo = fileURLToPath(new URL('..', import.meta.url))
// GitHub Pages serves the repository at /liquid-glass-ui/. `DOCS_BASE_PATH=` (empty) for a
// local server at the root.
const basePath = process.env.DOCS_BASE_PATH ?? '/liquid-glass-ui'

/** @type {import('next').NextConfig} */
const config = {
  output: 'export',
  basePath,
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // The pages render the library's source and stories from the repository (../src).
  turbopack: { root: repo },
  outputFileTracingRoot: repo,
}

export default createMDX()(config)
