<div align="center">

<img src="https://raw.githubusercontent.com/kejie1/liquid-glass-ui/main/docs/assets/hero.webp" alt="亮色（左）和暗色（右）下的 Liquid Glass 组件：日历、卡片、分段控件、滑块、标签栏、设置列表和搜索栏，浮在彩色背景上" width="100%">

# Liquid Glass UI

**Apple 的 Liquid Glass（iOS 26 / macOS Tahoe）风格的 React 组件库：会折射背后内容的玻璃按钮、标签栏、工具栏、弹层和表单。**

[![npm](https://img.shields.io/npm/v/liquid-glass-elements?logo=npm&label=npm)](https://www.npmjs.com/package/liquid-glass-elements)
[![downloads](https://img.shields.io/npm/dm/liquid-glass-elements?logo=npm&label=downloads)](https://www.npmjs.com/package/liquid-glass-elements)
[![CI](https://github.com/kejie1/liquid-glass-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/kejie1/liquid-glass-ui/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/liquid-glass-elements)](https://github.com/kejie1/liquid-glass-ui/blob/main/LICENSE)
[![size](https://img.shields.io/badge/gzip-Button%2011%20kB%20%C2%B7%20CSS%2021%20kB-0a84ff)](https://github.com/kejie1/liquid-glass-ui/blob/main/size-budget.json)
[![Docs](https://github.com/kejie1/liquid-glass-ui/actions/workflows/pages.yml/badge.svg)](https://kejie1.github.io/liquid-glass-ui/)

[**文档与在线示例**](https://kejie1.github.io/liquid-glass-ui/) · [快速开始](#快速开始) · [组件](#组件) · [更新记录](./CHANGELOG.md)

</div>

- **会折射的玻璃**：Chromium 上用 SVG 位移图做透镜折射，边缘随背后内容弯曲；Safari 和 Firefox 自动降级为磨砂，形状、描边和高光不变。
- **近 60 个组件**：按钮、表单、日期和时间选择、表格、导航栏、标签栏、弹层、抽屉、通知、骨架屏……每一个都有亮 / 暗两种外观，基于 Radix，键盘可用。
- **一个变量换主题色**：13 个 Apple 系统色预设或任意颜色，悬停、按下、淡底、焦点环和深色版全部自动推导。
- **性能模式**：`glass="auto | full | lite | off"`，手机和低端设备可以少画玻璃。
- **无障碍**：降低透明度、增强对比度、减弱动态效果、强制颜色都有对应样式；每个故事都过了 axe（0 违规）。
- **三种用法**：装 npm 包；用 `npx shadcn@latest add` 从我们的 shadcn registry 复制源码；或用自带的 CLI 复制（不需要 shadcn）。
- **TypeScript 和 Next.js**：自带类型；`'use client'` 已标好，App Router 的 Server Component 里可以直接引组件，首屏不闪。

<p align="center">
  <img src="https://raw.githubusercontent.com/kejie1/liquid-glass-ui/main/docs/assets/glass-motion.webp" alt="动图：高光跟着指针移动，然后把底部面板向下拖走，再点按钮把它请回来" width="360">
</p>

## 快速开始

```bash
npm install liquid-glass-elements
# 或 pnpm add / yarn add / bun add
```

对等依赖是 `react` 和 `react-dom`（18.2+ 或 19）。在应用入口引一次样式，然后用组件：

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

`ThemeProvider` 一次设置主题色、亮 / 暗和玻璃模式；弹出的菜单和对话框也会带上同样的设置。样式不含 Tailwind 的 preflight 和工具类，不会重置你的页面，也不会盖掉你的 Tailwind 工具类；用 Tailwind 的项目可以另外取令牌和预设，见[文档](https://kejie1.github.io/liquid-glass-ui/?path=/docs/%E5%BC%80%E5%A7%8B%E4%BD%BF%E7%94%A8-%E4%BB%8B%E7%BB%8D--docs)。

### 复制源码（不装包）

代码归你、随便改。两种命令行方式，复制出来的源码是同一份。

**shadcn CLI**（项目已经用 shadcn/ui 初始化过：Tailwind v4，shadcn CLI 4.7+）：

```bash
npx shadcn@latest add https://kejie1.github.io/liquid-glass-ui/r/dialog.json
```

每个组件一个地址：`https://kejie1.github.io/liquid-glass-ui/r/<名字>.json`（`date-picker`、`otp-field` 这样的 kebab-case），第一个组件会带上基础文件（玻璃引擎、主题，和唯一的 CSS 文件 `styles/liquid-glass.css`），依赖的其它组件和 npm 包也自动装好；组件项里只有 `.ts` / `.tsx`；目录见 [`r/registry.json`](https://kejie1.github.io/liquid-glass-ui/r/registry.json)。可选：在 `components.json` 里配置命名空间，之后用 `@liquid-glass/dialog`：

```json
{ "registries": { "@liquid-glass": "https://kejie1.github.io/liquid-glass-ui/r/{name}.json" } }
```

**自带 CLI**（不需要 shadcn），随 npm 包发布，`npx` 直接运行：

```bash
npx liquid-glass-elements@latest init --css src/index.css  # 核心文件、唯一的 liquid-glass.css、样式导入
npx liquid-glass-elements@latest add button tabs # 按需添加（只复制 .ts/.tsx），递归带上依赖
npx liquid-glass-elements@latest list            # 全部组件
```

复制进项目的 CSS 永远只有一个文件（`liquid-glass.css`，导入一次），组件文件夹里只有 `.ts` / `.tsx`。样式是 CSS 而不是 Tailwind 类，因为背景模糊、SVG 折射、多层高光、系统偏好变体和设计令牌工具类写不出来，所以也不需要给 Tailwind 加 `@source`。Tailwind v4 的 `bg-accent` 这类别名是可选的（`init --theme`）。

每个组件文档页的「源码 / 复制代码」有 **命令行** 和 **手动**（该组件的 TS 文件逐个复制或全部复制，加一个一次性的样式文件，带复制和下载按钮）两个标签页。细节、样式怎么加载、目录结构和与 npm 包的区别：[手动安装](https://kejie1.github.io/liquid-glass-ui/?path=/docs/%E5%BC%80%E5%A7%8B%E4%BD%BF%E7%94%A8-%E6%89%8B%E5%8A%A8%E5%AE%89%E8%A3%85%EF%BC%88%E5%A4%8D%E5%88%B6%E4%BB%A3%E7%A0%81%EF%BC%89--docs)。

给 AI 助手看的说明在 [`llms.txt`](https://kejie1.github.io/liquid-glass-ui/llms.txt)（简介和组件清单）和 [`llms-full.txt`](https://kejie1.github.io/liquid-glass-ui/llms-full.txt)（每个组件的导入、属性和示例），由源码生成，不会过期。

### Next.js

在 App Router 里：在根 `layout.tsx` 引一次样式并包上 `ThemeProvider`，`'use client'` 已经标在组件上，Server Component 里可以直接引用；用 `ThemeScript` 避免暗色首屏闪烁。Pages Router、Tailwind 和复制源码模式见[在 Next.js 中使用](https://kejie1.github.io/liquid-glass-ui/?path=/docs/%E5%BC%80%E5%A7%8B%E4%BD%BF%E7%94%A8-%E5%9C%A8-next-js-%E4%B8%AD%E4%BD%BF%E7%94%A8--docs)，仓库里有[可运行的示例](./examples/nextjs)。

## 组件

每个组件在文档站都有简介、可交互示例、属性表、无障碍说明、复制命令和 npm 引入写法。

- **控件**：[Button](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-button--docs)、[Badge](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-badge--docs)、[Checkbox](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-checkbox--docs)、[CheckboxGroup](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-checkboxgroup--docs)、[Input](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-input--docs)、[NumberField](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-numberfield--docs)、[RadioGroup](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-radiogroup--docs)、[SearchField](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-searchfield--docs)、[Select](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-select--docs)、[Slider](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-slider--docs)、[Stepper](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-stepper--docs)、[Switch](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-switch--docs)、[Tabs](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-tabs--docs)、[Textarea](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-textarea--docs)、[Toggle](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-toggle--docs)、[ToggleGroup](https://kejie1.github.io/liquid-glass-ui/?path=/docs/controls-togglegroup--docs)
- **表单**：[Field](https://kejie1.github.io/liquid-glass-ui/?path=/docs/forms-field--docs)、[Fieldset](https://kejie1.github.io/liquid-glass-ui/?path=/docs/forms-fieldset--docs)、[Form](https://kejie1.github.io/liquid-glass-ui/?path=/docs/forms-form--docs)、[Autocomplete](https://kejie1.github.io/liquid-glass-ui/?path=/docs/forms-autocomplete--docs)、[Combobox](https://kejie1.github.io/liquid-glass-ui/?path=/docs/forms-combobox--docs)、[MultiSelect](https://kejie1.github.io/liquid-glass-ui/?path=/docs/forms-multiselect--docs)、[OTPField](https://kejie1.github.io/liquid-glass-ui/?path=/docs/forms-otpfield--docs)、[DatePicker](https://kejie1.github.io/liquid-glass-ui/?path=/docs/forms-datepicker--docs)、[TimePicker](https://kejie1.github.io/liquid-glass-ui/?path=/docs/forms-timepicker--docs)
- **内容**：[List](https://kejie1.github.io/liquid-glass-ui/?path=/docs/content-list--docs)、[Table](https://kejie1.github.io/liquid-glass-ui/?path=/docs/content-table--docs)、[Accordion](https://kejie1.github.io/liquid-glass-ui/?path=/docs/content-accordion--docs)、[Collapsible](https://kejie1.github.io/liquid-glass-ui/?path=/docs/content-collapsible--docs)、[Avatar](https://kejie1.github.io/liquid-glass-ui/?path=/docs/content-avatar--docs)、[Empty](https://kejie1.github.io/liquid-glass-ui/?path=/docs/content-empty--docs)、[ScrollArea](https://kejie1.github.io/liquid-glass-ui/?path=/docs/content-scrollarea--docs)、[Separator](https://kejie1.github.io/liquid-glass-ui/?path=/docs/content-separator--docs)
- **导航**：[TabBar](https://kejie1.github.io/liquid-glass-ui/?path=/docs/navigation-tabbar--docs)、[Toolbar](https://kejie1.github.io/liquid-glass-ui/?path=/docs/navigation-toolbar--docs)、[NavigationBar](https://kejie1.github.io/liquid-glass-ui/?path=/docs/navigation-navigationbar--docs)、[NavigationMenu](https://kejie1.github.io/liquid-glass-ui/?path=/docs/navigation-navigationmenu--docs)、[Menubar](https://kejie1.github.io/liquid-glass-ui/?path=/docs/navigation-menubar--docs)、[Breadcrumb](https://kejie1.github.io/liquid-glass-ui/?path=/docs/navigation-breadcrumb--docs)、[Pagination](https://kejie1.github.io/liquid-glass-ui/?path=/docs/navigation-pagination--docs)、[PageControl](https://kejie1.github.io/liquid-glass-ui/?path=/docs/navigation-pagecontrol--docs)
- **浮层**：[Dialog](https://kejie1.github.io/liquid-glass-ui/?path=/docs/overlays-dialog--docs)、[Sheet](https://kejie1.github.io/liquid-glass-ui/?path=/docs/overlays-sheet--docs)、[Drawer](https://kejie1.github.io/liquid-glass-ui/?path=/docs/overlays-drawer--docs)、[ActionSheet](https://kejie1.github.io/liquid-glass-ui/?path=/docs/overlays-actionsheet--docs)、[Popover](https://kejie1.github.io/liquid-glass-ui/?path=/docs/overlays-popover--docs)、[Tooltip](https://kejie1.github.io/liquid-glass-ui/?path=/docs/overlays-tooltip--docs)、[PreviewCard](https://kejie1.github.io/liquid-glass-ui/?path=/docs/overlays-previewcard--docs)、[DropdownMenu](https://kejie1.github.io/liquid-glass-ui/?path=/docs/overlays-dropdownmenu--docs)、[ContextMenu](https://kejie1.github.io/liquid-glass-ui/?path=/docs/overlays-contextmenu--docs)、[Toast](https://kejie1.github.io/liquid-glass-ui/?path=/docs/overlays-toast--docs)
- **状态**：[Progress](https://kejie1.github.io/liquid-glass-ui/?path=/docs/status-progress--docs)、[Meter](https://kejie1.github.io/liquid-glass-ui/?path=/docs/status-meter--docs)、[ActivityIndicator](https://kejie1.github.io/liquid-glass-ui/?path=/docs/status-activityindicator--docs)、[Skeleton](https://kejie1.github.io/liquid-glass-ui/?path=/docs/status-skeleton--docs)
- **材质与布局**：[GlassSurface](https://kejie1.github.io/liquid-glass-ui/?path=/docs/material-glasssurface--docs)、[Card](https://kejie1.github.io/liquid-glass-ui/?path=/docs/layout-card--docs)

## 指南

- [介绍](https://kejie1.github.io/liquid-glass-ui/?path=/docs/%E5%BC%80%E5%A7%8B%E4%BD%BF%E7%94%A8-%E4%BB%8B%E7%BB%8D--docs)：安装、样式、`ThemeProvider`。
- [手动安装（复制代码）](https://kejie1.github.io/liquid-glass-ui/?path=/docs/%E5%BC%80%E5%A7%8B%E4%BD%BF%E7%94%A8-%E6%89%8B%E5%8A%A8%E5%AE%89%E8%A3%85%EF%BC%88%E5%A4%8D%E5%88%B6%E4%BB%A3%E7%A0%81%EF%BC%89--docs)：CLI 和完全手动两种方式。
- [在 Next.js 中使用](https://kejie1.github.io/liquid-glass-ui/?path=/docs/%E5%BC%80%E5%A7%8B%E4%BD%BF%E7%94%A8-%E5%9C%A8-next-js-%E4%B8%AD%E4%BD%BF%E7%94%A8--docs)：App Router、Pages Router、Tailwind、支持的版本。
- [主题色与玻璃模式](https://kejie1.github.io/liquid-glass-ui/?path=/docs/%E5%BC%80%E5%A7%8B%E4%BD%BF%E7%94%A8-%E4%B8%BB%E9%A2%98%E4%B8%8E%E7%8E%BB%E7%92%83%E6%A8%A1%E5%BC%8F--docs)：13 个预设、自定义颜色、`ThemeScript`、`auto` 怎么判断设备。
- [无障碍](https://kejie1.github.io/liquid-glass-ui/?path=/docs/%E5%BC%80%E5%A7%8B%E4%BD%BF%E7%94%A8-%E6%97%A0%E9%9A%9C%E7%A2%8D--docs)：系统偏好、对比度、键盘与语义。
- [浏览器支持](https://kejie1.github.io/liquid-glass-ui/?path=/docs/%E5%BC%80%E5%A7%8B%E4%BD%BF%E7%94%A8-%E6%B5%8F%E8%A7%88%E5%99%A8%E6%94%AF%E6%8C%81--docs)：各引擎画哪一档材质，哪里降级。
- [参考](./docs/reference.md)：玻璃原语、降级与性能模式、主题的完整说明和全部组件对照表。

## 浏览器与版本

| 引擎                               | 玻璃                                                   |
| ---------------------------------- | ------------------------------------------------------ |
| Chromium 111+（Chrome、Edge、Arc） | SVG 折射 + 磨砂                                        |
| Safari 16.4+、Firefox 121+         | 磨砂（`LiquiBackdrop` 内折射一份已知背景），边缘光仍在 |
| 开启“降低透明度”                   | 实色表面                                               |

React 18.2+ / 19，Next.js 14.2 / 15 / 16（App Router）。完整兼容表见[在 Next.js 中使用](https://kejie1.github.io/liquid-glass-ui/?path=/docs/%E5%BC%80%E5%A7%8B%E4%BD%BF%E7%94%A8-%E5%9C%A8-next-js-%E4%B8%AD%E4%BD%BF%E7%94%A8--docs)。包体积（gzip）：只用 `Button` 约 11 kB，全部样式约 19 kB；发布时由 `npm run size` 对照预算检查。

## 材质与设计依据

材质分层依据 Apple Human Interface Guidelines：控件用 **regular**，照片和视频上的控件用 **clear**，**内容层（卡片）不用 Liquid Glass**；主要操作和破坏性操作是实心系统色，不是染色透镜。光学实现改编自 MIT 许可的 [@liqui-design/glass](https://github.com/leefanv/liqui-design)（Copyright © 2026 Fan Li）。详细的取舍和规格对照在[参与贡献](https://github.com/kejie1/liquid-glass-ui/blob/main/CONTRIBUTING.md#设计取舍)。

## 参与贡献

开发、测试、发布流程和设计取舍见 [CONTRIBUTING.md](./CONTRIBUTING.md)。问题和建议请到 [Issues](https://github.com/kejie1/liquid-glass-ui/issues)。

## 许可

[MIT](./LICENSE)。npm 上的 `liquid-glass-ui` 是别人的包，与本项目无关；本项目发布为 [`liquid-glass-elements`](https://www.npmjs.com/package/liquid-glass-elements)，每个版本由 GitHub Actions 带 [provenance](https://docs.npmjs.com/generating-provenance-statements) 发布，可用 `npm audit signatures` 校验。
