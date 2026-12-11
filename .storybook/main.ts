import type { StorybookConfig } from '@storybook/react-vite'
import tailwindcss from '@tailwindcss/vite'
import remarkGfm from 'remark-gfm'

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.tsx'],
  // logo.svg and favicon.svg; copied to the build root, so they resolve under any base path.
  // generated/site is written by scripts/registry.mjs and scripts/llms.mjs (the prestorybook and
  // prebuild-storybook scripts run them): the shadcn registry (/r/*.json) and llms.txt. It is kept
  // out of public/ so that the library build does not copy it into dist and the npm package.
  staticDirs: ['../public', { from: '../generated/site', to: '/' }],
  // Sidebar order: the guides first (and in reading order), then the component groups, each
  // sorted by name. A component's own stories keep the order they are written in.
  storySorts: [
    {
      order: [
        '开始使用',
        [
          '介绍',
          '手动安装（复制代码）',
          '在 Next.js 中使用',
          '主题与玻璃模式',
          '无障碍',
          '浏览器支持',
        ],
        'Overview',
        'Material',
        'Controls',
        'Forms',
        'Content',
        'Navigation',
        'Overlays',
        'Status',
        'Layout',
      ],
    },
    { method: 'alphabetical' },
  ],
  addons: [
    '@storybook/addon-a11y',
    {
      name: '@storybook/addon-docs',
      // GitHub-flavoured Markdown, for the tables on the guide pages.
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  async viteFinal(config) {
    config.plugins = [...(config.plugins ?? []), tailwindcss()]
    return config
  },
}

export default config
