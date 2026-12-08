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
      },
    },
  },
})
