import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import dts from 'vite-plugin-dts'

const buildingLibrary = process.env.npm_lifecycle_event === 'build'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    buildingLibrary &&
      dts({
        tsconfigPath: 'tsconfig.build.json',
        include: ['src'],
        exclude: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'src/**/*.stories.tsx', 'src/test'],
        insertTypesEntry: true,
        bundleTypes: true,
      }),
  ].filter(Boolean),
  build: {
    lib: {
      entry: {
        index: 'src/index.ts',
        preset: 'src/preset.ts',
        utils: 'src/utils.ts',
      },
      formats: ['es', 'cjs'],
      fileName: (format, entryName) => `${entryName}.${format === 'es' ? 'js' : 'cjs'}`,
    },
    cssCodeSplit: false,
    sourcemap: true,
    emptyOutDir: true,
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        /^@radix-ui\//,
        'class-variance-authority',
        'clsx',
        'tailwind-merge',
      ],
      output: {
        assetFileNames: (info) =>
          info.names?.some((name) => name.endsWith('.css')) ? 'styles.css' : '[name][extname]',
        exports: 'named',
        // One output file per source module, so each keeps (or lacks) its own "use client":
        // the hooks and components are client modules, the helpers are not, and a Server
        // Component can still call those. A single bundle would have to be all one or the other.
        preserveModules: true,
        preserveModulesRoot: 'src',
      },
    },
  },
})
