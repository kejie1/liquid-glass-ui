<div align="center">

[English](https://github.com/kejie1/liquid-glass-ui/blob/main/README.md) | **简体中文**

  <a href="https://kejie1.github.io/liquid-glass-ui/zh/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/kejie1/liquid-glass-ui/main/docs/assets/landing-zh-dark.webp">
      <img src="https://raw.githubusercontent.com/kejie1/liquid-glass-ui/main/docs/assets/landing-zh-light.webp" width="100%" alt="Liquid Glass UI 首页，蓝色流动玻璃背景上的亮度滑块和调节工具栏。点击试用组件。">
    </picture>
  </a>

# Liquid Glass UI

**Apple Liquid Glass（iOS 26 / macOS Tahoe）风格的 React 组件库：会折射背后内容的玻璃。**

基于 [Radix UI](https://www.radix-ui.com/) 原语构建 · 兼容 shadcn CLI 与 registry · npm 包名 [`liquid-glass-elements`](https://www.npmjs.com/package/liquid-glass-elements)

[![npm](https://img.shields.io/npm/v/liquid-glass-elements?logo=npm&label=npm)](https://www.npmjs.com/package/liquid-glass-elements)
[![downloads](https://img.shields.io/npm/dm/liquid-glass-elements?logo=npm&label=downloads)](https://www.npmjs.com/package/liquid-glass-elements)
[![CI](https://github.com/kejie1/liquid-glass-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/kejie1/liquid-glass-ui/actions/workflows/ci.yml)
[![size](https://img.shields.io/badge/gzip-Button%2011%20kB%20%C2%B7%20CSS%2020%20kB-0a84ff)](https://github.com/kejie1/liquid-glass-ui/blob/main/size-budget.json)
[![license](https://img.shields.io/npm/l/liquid-glass-elements)](https://github.com/kejie1/liquid-glass-ui/blob/main/LICENSE)

[**文档与在线示例**](https://kejie1.github.io/liquid-glass-ui/zh/docs/) · [Storybook](https://kejie1.github.io/liquid-glass-ui/storybook/) · [更新记录](https://github.com/kejie1/liquid-glass-ui/blob/main/CHANGELOG.md)

</div>

## 特点

- **真实折射，平滑降级**：Chromium 上用 SVG 位移图做透镜折射，边缘随背后内容弯曲；Safari 和 Firefox 自动降级为磨砂，形状、描边和高光不变。
- **57 个组件，亮 / 暗两种外观**：按钮、表单、日期和时间选择、表格、标签栏、工具栏、菜单、对话框、面板、通知……底层是 Radix 的交互，键盘可用。
- **一个变量换主题色**：13 个 Apple 系统色预设或任意颜色，悬停、按下、淡底、焦点环和深色版全部自动推导。
- **默认无障碍**：降低透明度、增强对比度、减弱动态效果、强制颜色都有对应样式；每个故事都过了 axe（0 违规）。
- **融入你的技术栈**：自带 TypeScript 类型，支持 React 18.2+ / 19、Next.js App Router（`'use client'` 已标好，暗色首屏不闪）；样式不会重置你的页面，也不会盖掉你的 Tailwind 工具类。

<p align="center">
  <img src="https://raw.githubusercontent.com/kejie1/liquid-glass-ui/main/docs/assets/glass-motion.webp" alt="动图：指针扫过玻璃卡片，高光跟着它移动，然后拨开开关、拖动滑块、切换分段控件" width="480">
</p>

## 快速开始

```bash
npm install liquid-glass-elements
```

```tsx
import 'liquid-glass-elements/styles.css'
import { Button, ThemeProvider } from 'liquid-glass-elements'

export function App() {
  return (
    <ThemeProvider accent="blue" theme="system" glass="auto">
      <Button variant="prominent">继续</Button>
    </ThemeProvider>
  )
}
```

`ThemeProvider` 一次设置主题色、亮 / 暗和玻璃模式（`full`、`lite`、`off` 或 `auto`），弹出的菜单和对话框也会带上。更多见[文档](https://kejie1.github.io/liquid-glass-ui/zh/docs/)；Next.js 见[在 Next.js 中使用](https://kejie1.github.io/liquid-glass-ui/zh/docs/installation/#nextjs)和[可运行的示例](https://github.com/kejie1/liquid-glass-ui/tree/main/examples/nextjs)。

## 组件

- **控件**：Button, Badge, Checkbox, CheckboxGroup, Input, NumberField, RadioGroup, SearchField, Select, Slider, Stepper, Switch, Tabs, Textarea, Toggle, ToggleGroup
- **表单**：Field, Fieldset, Form, Autocomplete, Combobox, MultiSelect, OTPField, DatePicker, TimePicker
- **内容**：List, Table, Accordion, Collapsible, Avatar, Empty, ScrollArea, Separator
- **导航**：TabBar, Toolbar, NavigationBar, NavigationMenu, Menubar, Breadcrumb, Pagination, PageControl
- **浮层**：Dialog, Sheet, Drawer, ActionSheet, Popover, Tooltip, PreviewCard, DropdownMenu, ContextMenu, Toast
- **状态**：Progress, Meter, ActivityIndicator, Skeleton
- **材质**：GlassSurface, Card

每个组件都有自己的文档页：可交互示例、属性表、无障碍说明和可复制的代码。[浏览文档](https://kejie1.github.io/liquid-glass-ui/zh/docs/)或 [Storybook](https://kejie1.github.io/liquid-glass-ui/storybook/)。

## 安装方式

- **npm 包**（推荐）：`npm install liquid-glass-elements`，见上。
- **自带 CLI**，把源码复制进任何 React 项目：先 `npx liquid-glass-elements@latest init`，再 `npx liquid-glass-elements@latest add button`。[说明](https://kejie1.github.io/liquid-glass-ui/zh/docs/installation/#其他安装方式)
- **shadcn CLI**，项目已经在用 shadcn 时：`npx shadcn@latest add https://kejie1.github.io/liquid-glass-ui/r/dialog.json`。[registry 说明](https://kejie1.github.io/liquid-glass-ui/zh/docs/installation/#其他安装方式)
- **手动**：在组件文档页复制它的文件和唯一的样式文件。[手动安装](https://kejie1.github.io/liquid-glass-ui/zh/docs/installation/#其他安装方式)

## 了解更多

- [主题色与玻璃模式](https://kejie1.github.io/liquid-glass-ui/zh/docs/theme/)：主题色预设、自定义颜色、`ThemeScript`、层级
- [无障碍](https://kejie1.github.io/liquid-glass-ui/zh/docs/accessibility/) · [浏览器支持](https://kejie1.github.io/liquid-glass-ui/zh/docs/browser-support/)
- 给 AI 助手看的 [`llms.txt`](https://kejie1.github.io/liquid-glass-ui/llms.txt)
- [更新记录](https://github.com/kejie1/liquid-glass-ui/blob/main/CHANGELOG.md) · [参与贡献](https://github.com/kejie1/liquid-glass-ui/blob/main/CONTRIBUTING.md) · [Issues](https://github.com/kejie1/liquid-glass-ui/issues)

## 许可

[MIT](https://github.com/kejie1/liquid-glass-ui/blob/main/LICENSE)。光学实现改编自 MIT 许可的 [@liqui-design/glass](https://github.com/leefanv/liqui-design)（Copyright © 2026 Fan Li）。

npm 上的 `liquid-glass-ui` 是别人的包，与本项目无关；本项目发布为 [`liquid-glass-elements`](https://www.npmjs.com/package/liquid-glass-elements)。每个版本由 GitHub Actions 带 [provenance](https://docs.npmjs.com/generating-provenance-statements) 发布，可用 `npm audit signatures` 校验。
