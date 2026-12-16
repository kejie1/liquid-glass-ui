import { uiTranslations } from 'fumadocs-ui/i18n'
import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'
import { i18n } from './i18n'
import { GITHUB, NPM, STORYBOOK } from './site'
import { Logo } from '@/components/logo'
import {
  LanguageSelect,
  LanguageSelectText,
  SearchTriggerFull,
  SearchTriggerSm,
  ThemeSwitch,
} from '@/components/chrome'

export const translations = i18n
  .translations()
  .extend(uiTranslations())
  .add({
    en: { displayName: 'English' },
    zh: {
      displayName: '中文',
      'Search(search trigger)': '搜索文档',
      'Search(search dialog)': '搜索组件和文档',
      'Open Search(search trigger)(aria-label)': '打开搜索',
      'Close Search(search dialog)(aria-label)': '关闭搜索',
      'No results found(search dialog)': '没有找到结果',
      'Search failed(search dialog)': '搜索失败',
      'On this page(table of contents)': '本页目录',
      'No Headings(table of contents)': '没有标题',
      'Table of Contents(inline table of contents)': '目录',
      'Next Page(pagination)': '下一页',
      'Previous Page(pagination)': '上一页',
      'Choose a language(language switcher)': '选择语言',
      'Toggle Theme(theme switcher)(aria-label)': '切换主题',
      'Light(theme switcher)(aria-label)': '亮色',
      'Dark(theme switcher)(aria-label)': '暗色',
      'System(theme switcher)(aria-label)': '跟随系统',
      'Last updated on(page footer)': '最后更新于',
      'Edit on GitHub(edit page)': '在 GitHub 上编辑',
      'Copy Text(code block)(aria-label)': '复制代码',
      'Copied Text(code block)(aria-label)': '已复制',
      'Copy Anchor Link(heading anchor)(aria-label)': '复制标题链接',
      'Copied Anchor Link(heading anchor)(aria-label)': '已复制链接',
      'Open Sidebar(sidebar)(aria-label)': '打开侧栏',
      'Close Sidebar(sidebar)(aria-label)': '关闭侧栏',
      'Collapse Sidebar(sidebar)(aria-label)': '收起侧栏',
      'Toggle Menu(home layout header)(aria-label)': '展开菜单',
      'Skip to Content(skip link)': '跳到正文',
      'Page Not Found(404 not found page)': '页面不存在',
      'Back to Home(404 not found page)': '返回首页',
      'Prop(type table)': '属性',
      'Type(type table)': '类型',
      'Default(type table)': '默认值',
    },
  })

export function baseOptions(lang: string): BaseLayoutProps {
  return {
    i18n: true,
    // The title goes to the landing page; the docs open at /{lang}/docs.
    nav: { title: <Logo />, url: `/${lang}` },
    // The chrome is the library's own components (components/chrome.tsx).
    slots: {
      themeSwitch: ThemeSwitch,
      searchTrigger: { sm: SearchTriggerSm, full: SearchTriggerFull },
      languageSelect: { root: LanguageSelect, text: LanguageSelectText },
    },
    githubUrl: GITHUB,
    links: [
      {
        text: lang === 'zh' ? '组件' : 'Components',
        url: `/${lang}/docs/components/button`,
        active: 'nested-url',
      },
      { text: 'Storybook', url: STORYBOOK, external: true },
      { text: 'npm', url: NPM, external: true },
    ],
  }
}
