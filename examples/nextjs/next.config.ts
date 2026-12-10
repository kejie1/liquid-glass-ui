import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // The example lives inside the library's repository, which has its own lockfile.
  turbopack: { root: process.cwd() },
}

export default nextConfig
