# Liquid Glass UI

[![npm](https://img.shields.io/npm/v/liquid-glass-elements?logo=npm&label=npm)](https://www.npmjs.com/package/liquid-glass-elements)
[![CI](https://github.com/kejie1/liquid-glass-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/kejie1/liquid-glass-ui/actions/workflows/ci.yml)
[![Docs](https://github.com/kejie1/liquid-glass-ui/actions/workflows/pages.yml/badge.svg)](https://kejie1.github.io/liquid-glass-ui/)

**📖 文档与在线示例：<https://kejie1.github.io/liquid-glass-ui/>**（Storybook：开始使用指南、全部 60 多个组件的文档页和可交互示例，顶部工具栏可切换亮 / 暗、主题色、玻璃模式、对比度和动态效果）

一套面向 React 的 **Liquid Glass** 组件库，视觉规范对齐 Apple 在 iOS 26 / macOS Tahoe 中的系统控件：胶囊按钮、浮动标签栏与工具栏、分段控件、警告框，以及会随底层内容弯曲的玻璃边缘。

材质按 Apple Human Interface Guidelines 的 Liquid Glass 来分层，光学实现改编自 MIT 许可的 [@liqui-design/glass](https://github.com/leefanv/liqui-design)（Copyright © 2026 Fan Li）：

- **regular**（多数控件、警告框、菜单、弹出层）：模糊并抬高亮度，让文字可读，背景仍能透出来。对应 HIG Materials 的 regular。
- **clear**（只用于照片、视频这类丰富背景上的控件）：高透明。HIG 写明亮背景下可加一层约 35% 的暗色压暗。
- **内容层不用 Liquid Glass**。卡片使用标准材质（模糊 + 分组底色），这是 HIG 的明确规则。
- 折射：圆角矩形的符号距离场、按剖面查表、Snell 定律 n = 1.5。位移图按尺寸做 LRU 缓存。模糊和位移分两层，避免滤镜解码时整段 `backdrop-filter` 失效。
- 高光是烘焙的边缘光：主光在上方，两侧是一条设备像素宽的暗线。Safari / Firefox 不能把 SVG 滤镜用于 `backdrop-filter` 时，包在 `LiquiBackdrop` 里会折射一份已知背景；否则退回磨砂，边缘光仍在。
- 带品牌色或破坏性含义的按钮是实心系统色，不是染色透镜。HIG 用强调色标出主要操作，用系统红标出破坏性操作。

## 安装

```bash
npm install liquid-glass-elements
# 或
pnpm add liquid-glass-elements
yarn add liquid-glass-elements
bun add liquid-glass-elements
```

已发布到 npm：[`liquid-glass-elements`](https://www.npmjs.com/package/liquid-glass-elements)（npm 上的 `liquid-glass-ui` 是别人的包，与本项目无关）；GitHub 仓库仍是 `kejie1/liquid-glass-ui`。从 0.2.1 起每个版本都由 GitHub Actions 发布并带 [provenance](https://docs.npmjs.com/generating-provenance-statements)，可以用 `npm audit signatures` 校验。

对等依赖：`react`、`react-dom`（18.2+ 或 19）。Radix、`class-variance-authority`、`clsx`、`tailwind-merge`（只有公开的 `cn()` 用到）会作为依赖一并安装。支持的版本见[在 Next.js 中使用](#在-nextjs-中使用)里的兼容表。

在应用入口引入编译好的样式（只需一次）：

```tsx
import 'liquid-glass-elements/styles.css'
import { Button, TabBar, TabBarItem } from 'liquid-glass-elements'

export function Example() {
  return <Button variant="prominent">继续</Button>
}
```

把 `.dark` 放在 `<html>` 上，这样通过 Portal 渲染的菜单、对话框和提示也会进入暗色材质。

```tsx
document.documentElement.classList.toggle('dark', isDark)
```

## 复制源码（不装包）

也可以像 shadcn/ui 那样把组件源码直接复制进项目，代码归你所有、随便改。这是我们自己的格式（`cli/manifest.json` + 自带 CLI），不是 shadcn registry，也不需要 `components.json`。CLI 随 npm 包一起发布，`npx` 直接运行：

```bash
# 复制核心（玻璃引擎、GlassSurface、cn、ThemeProvider、令牌和 CSS），写 liquid-glass.json，
# 并把样式导入加到 src/index.css
npx liquid-glass-elements@latest init --css src/index.css

# 按需添加组件：递归带上依赖的组件和辅助文件；已存在的文件默认跳过（--overwrite 覆盖）
npx liquid-glass-elements@latest add button dialog select date-picker --install

npx liquid-glass-elements@latest list
```

不经过 npm 也可以：把 `npx liquid-glass-elements@latest` 换成 `npx github:kejie1/liquid-glass-ui`（需要 git），直接从 GitHub 运行同一个 CLI。

- 默认复制到 `src/components/liquid-glass/`（没有 `src/` 的 Next.js 项目是 `components/liquid-glass/`），导入全部是相对路径；`--dir` 换目录，`--alias @/components/liquid-glass` 改成别名导入。
- `--install` 用 npm / pnpm / yarn / bun（按锁文件判断）装好需要的 npm 包；不加时只打印安装命令。
- 源码默认来自 CLI 自己那份（`npx liquid-glass-elements@0.2.0` 或 `npx github:kejie1/liquid-glass-ui#v0.2.0` 固定版本）；`--ref <tag/分支>` 改从 raw.githubusercontent.com 读取。
- **样式按组件复制**：`init` 复制基础样式（令牌、玻璃引擎、主题色、无障碍和性能模式），`add` 只复制所选组件及其依赖的 CSS（`styles/parts/`），并更新 `styles/liquid-glass.css` 的导入块（按层叠顺序；你只需要在全局样式表里导入它一次）。`add button` 不会带上 Table、DatePicker 等的样式。重复运行结果相同；已存在的文件默认保留，`--overwrite` 覆盖。
- Tailwind 可选：组件样式全在 CSS 里。v4 额外引入 `styles/theme.css`，v3 用复制过来的 `tailwind-preset.ts`。
- 文档站每个组件页都有 **源码 / 复制代码** 区块（完整源码、依赖、安装命令），手动复制的步骤见文档站的 [手动安装（复制代码）](https://kejie1.github.io/liquid-glass-ui/?path=/docs/开始使用-手动安装（复制代码）--docs)。
- 清单由 `npm run manifest`（`scripts/build-manifest.mjs`）从源码的 import 生成，`npm run build` 会先跑它，CI 检查提交的清单没有过期；`npm run test:copy` 新建一个 Vite + React + TS + Tailwind 应用，用 CLI 装上 Button、Dialog、Select、DatePicker，构建并在 Chromium 里检查玻璃折射。

## 在 Next.js 中使用

**支持的版本**

| 依赖                    | 支持的版本                                          | CI 里怎么测                                                                                         |
| ----------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| React / React DOM       | 18.2+、19                                           | 单元测试和类型检查：React 18.2.0、18.3.1、19                                                        |
| Next.js（App Router）   | 14.2+（React 18.3）、15（React 19）、16（React 19） | 用打包好的 tarball 装进应用，`next build` + `next start`，Chromium 里检查渲染、水合（无警告）和交互 |
| Next.js（Pages Router） | 同上                                                | 有文档，CI 未单独覆盖                                                                               |
| Tailwind CSS            | 可选；v3 用预设，v4 用 `theme.css`                  | v4（Vite 和 Next 应用）                                                                             |

支持 **App Router**（在 Server Component 页面里直接 import 组件）、Pages Router 和复制源码模式。每个用到 hooks、context、ref 或事件处理的模块都带 `"use client"`（构建用 `preserveModules`，指令按文件保留，摇树优化照常），纯函数放在不带指令的模块里，并从 `liquid-glass-elements/utils` 导出，Server Component 里可以直接调用。组件在服务端渲染时不访问 `window`、`document`、`matchMedia`，`ThemeProvider`、`glass="auto"`、`useId`、DatePicker 的“今天”不会产生水合不一致警告。

```tsx
// app/layout.tsx（Server Component）
import { ThemeProvider, ThemeScript } from 'liquid-glass-elements'
import 'liquid-glass-elements/styles.css'
import './globals.css'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning：ThemeScript 在水合前就改了 <html> 的属性
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        {/* 首帧之前按系统外观（或用户保存的选择）设好深浅色和玻璃档位，深色系统不闪白 */}
        <ThemeScript theme="system" glass="auto" storageKey="lg-theme" />
      </head>
      <body>
        <ThemeProvider accent="purple" theme="system" glass="auto" storageKey="lg-theme">
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

```tsx
// app/page.tsx（Server Component）：直接 import，日期用 'YYYY-MM-DD' 字符串
import { Button, DatePicker } from 'liquid-glass-elements'
import { buttonVariants } from 'liquid-glass-elements/utils'
```

- 复制源码模式：`npx liquid-glass-elements@latest init --css app/globals.css --alias @/components/liquid-glass`；没有 `src/` 的项目会复制到 `components/liquid-glass`，复制的文件保留 `"use client"`。
- 注意：不能从 Server Component 给客户端组件传函数；日期传 `'YYYY-MM-DD'` 而不是 `Date`（`DatePicker`、`Calendar` 的 `value`、`defaultValue`、`min`、`max`、`today` 都接受字符串）；“今天”只有浏览器知道，服务端渲染的日历要等水合后才画今天的高亮（或传 `today`）。
- 完整说明（Pages Router、Tailwind v3 / v4、注意事项）见文档站的 [在 Next.js 中使用](https://kejie1.github.io/liquid-glass-ui/?path=/docs/开始使用-在-next-js-中使用--docs)，可运行的例子在 [`examples/nextjs`](examples/nextjs)（`npm run test:next` 构建它并在 Chromium 里检查；`npm run test:next:copy` 在全新的 `create-next-app` 里测复制源码）。

## 玻璃原语

所有控件都建立在 `GlassSurface`（别名 `Glass`）上。

```tsx
import { GlassSurface } from 'liquid-glass-elements'

;<GlassSurface material="regular" radius="card" elevation="float" specular="pointer">
  标题放在更实的中心，边缘仍然折射背景。
</GlassSurface>
```

| 属性          | 取值                                                    | 作用                                                                       |
| ------------- | ------------------------------------------------------- | -------------------------------------------------------------------------- |
| `material`    | `regular`（默认） / `clear` / `thick`                   | regular 保证文字对比度；clear 更透，适合图标；thick 用于需要更强遮罩的面板 |
| `radius`      | `pill` / `field` / `card` / `sheet` / `menu` / `circle` | 对应系统控件的圆角：胶囊、输入框、小组件、表单、菜单、圆形旋钮             |
| `elevation`   | `none` / `raised` / `float`                             | 贴合内容，或像标签栏一样浮在内容之上                                       |
| `refraction`  | `boolean`                                               | 关闭后只保留模糊、染色和高光                                               |
| `specular`    | `pointer` / `edge` / `none`                             | 指针跟随高光，或只保留顶部边缘高光                                         |
| `interactive` | `boolean`                                               | 按下时弹簧缩放                                                             |
| `className`   | `string`                                                | 加在组件自己的类名之后（去重，不经过 tailwind-merge）                      |

组件内部使用 `forwardRef`。变体用 `class-variance-authority` 描述。组件自己的类名都是 `lg-*`（由库的 CSS 定义，不是 Tailwind 工具类），所以内部用 `cx()`（`clsx` + 去重）拼接，不再打包 tailwind-merge；导出的 `cn()`（`clsx` + `tailwind-merge`）不变，给你自己的标记用。

Tailwind 工具类（写在组件源码里，会进入编译 CSS）：

- `glass-blur-sm` / `glass-blur-md` / `glass-blur-lg` 调整 `--lg-blur`
- `glass-saturate`、`glass-highlight` 调整饱和度与高光

## 浏览器支持与降级

同一套形状、描边、高光、投影和交互在所有引擎上都一样；差别只在玻璃“材质层”。`GlassSurface` 在客户端挂载后按能力选材质档位（服务端渲染和首帧一律是 frost，避免水合不一致），档位写在类名 `liqui-glass--refract | copy | frost | clear` 上。

| 浏览器                                       | 材质档位                                                                              | 说明                                                                                                                                                                       |
| -------------------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chrome / Edge / Arc / Opera（Chromium 111+） | **refract**：`backdrop-filter: url(#svg)` 透镜折射 + 模糊                             | 完整效果；`corner-shape: squircle` 的连续圆角也只有 Chromium 画                                                                                                            |
| Safari 16.4+（macOS、iOS）                   | 在 `LiquiBackdrop` 里是 **copy**（复制背景层再折射），其余是 **frost**（模糊 + 染色） | WebKit 不接受 `backdrop-filter` 里的 `url()`（bug 245510），所以弹层、面板等没有边缘折射；圆角退回普通 `border-radius`（不放大补偿）；`-webkit-backdrop-filter` 全部带前缀 |
| Firefox 121+                                 | 同 Safari：**copy** / **frost**                                                       | 同上；滚动条用 `scrollbar-width` / `color-scheme`                                                                                                                          |
| 没有任何 `backdrop-filter` 的环境            | **clear**                                                                             | 例如 Firefox < 103 或关掉了该特性：自动换成更密的 clear 底色，保证文字可读                                                                                                 |

其它降级：

- **主题色**分三级：不支持 `color-mix` 时用纯色和固定的灰色描边/选中色；支持 `color-mix` 时派生悬停、按下、浅色底和焦点环；支持新版相对颜色（`oklch(from … calc(l + …))`）时再加上自动的深色版、可读的文字色和自动黑/白前景。Safari 16.4–17 实现的是旧草案（`l` 是百分比），会停在第二级而不是丢掉整组变量。
- **Popover 尾巴**用 `clip-path: path()`，三家都支持；阴影是独立的 SVG。
- **输入框**统一去掉原生外观：数字框没有上下箭头，搜索框没有 WebKit 的圆角和清除按钮，日期/时间在 Safari 里左对齐且空值不塌高，禁用态三家同一种灰。
- `prefers-reduced-motion` 在三家都生效；`prefers-reduced-transparency` 只在支持这个媒体查询的浏览器（目前是 Chromium）里换成不透明材质，其它浏览器照常显示玻璃。

**跨浏览器测试**：`npm run test:browsers` 先构建静态故事书，再用 Playwright 在 Chromium、WebKit、Firefox 上跑冒烟测试（无控制台错误、弹层开关、键盘、材质档位、主题色在各引擎的实际取值）。第一次运行前装浏览器：`npx playwright install chromium webkit firefox`（国内可设 `PLAYWRIGHT_DOWNLOAD_HOST=https://npmmirror.com/mirrors/playwright`；想用本机 Chrome 设 `PW_CHROMIUM_CHANNEL=chrome`）。`npm run test:browsers:shots` 把每个浏览器的亮/暗截图写到 `browser-shots/`。注意：无头 WebKit 和 Firefox 截图时不合成 `backdrop-filter` 模糊，所以截图里的毛玻璃看起来是“透明的”；`chromium-safari-tier` 项目用 Safari 的 UA 跑 Chromium，能看到真实 Safari 上的 frost/copy 档位效果。

## 性能模式（`glass`）

玻璃是整个库里最贵的东西：完整档位下每块表面有两层 `backdrop-filter`（模糊 + SVG 折射），再加上位移图和高光图的 canvas 生成。`ThemeProvider` 的 `glass` 属性决定画多少：

```tsx
<ThemeProvider glass="auto">…</ThemeProvider>
```

| 值             | 画什么                                                                                         |
| -------------- | ---------------------------------------------------------------------------------------------- |
| `full`（默认） | 完整的 Liquid Glass：Chromium 上是 SVG 折射，其余引擎按[浏览器支持](#浏览器支持与降级)选档位   |
| `lite`         | 一律 frost 档：模糊 + 染色 + 烘焙的描边高光，**没有位移图和 SVG 滤镜**；合成器的渲染通道减半   |
| `off`          | 对应 iOS 的“降低透明度”：没有任何 `backdrop-filter`，不透明材质 + 同样的形状、描边、高光和投影 |
| `auto`         | 客户端按设备选：见下面的判断；服务端和水合首帧是 `full`，之后再落到实际值                      |

生效范围是作用域：`glass` 写在 `data-glass` 属性上（包括浮层容器），所以弹层、菜单也一起变；子级 `ThemeProvider` 不写就继承，写了就覆盖。不用 Provider 也可以直接给任意祖先加 `data-glass="lite"`。`useGlassMode()` 返回当前生效的值（`full | lite | off`），`detectGlassMode(env)` / `resolveGlassMode(mode, env)` 是纯函数，方便测试或自己做选择。

**`auto` 的判断**（偏保守：误判成 `lite` 会让好手机丢效果，误判成 `full` 只是慢一点；缺失的信号一律不算“弱”）：

1. 系统要求降低透明度（`prefers-reduced-transparency: reduce`）→ `off`
2. `Save-Data` 打开 → `lite`
3. 逻辑核心 ≤ 2，或 `deviceMemory` ≤ 2 GB → `lite`
4. 逻辑核心 ≤ 4，并且（`deviceMemory` ≤ 4 GB，或者只有触摸指针且屏幕短边 ≤ 480px）→ `lite`
5. 其它 → `full`（Safari、Firefox 没有 `deviceMemory`，只看核心数和屏幕）

`auto` 会跟随运行时变化（用户在系统里打开降低透明度、切换省流量）。Storybook 工具栏有 **Glass** 开关（Full / Lite / Off / Auto）。

**引擎里的优化**（`full` 的外观不变——前后截图逐像素一致）：

- 离视口一个屏高以外的表面不生成位移图、高光图和 SVG 滤镜，靠近视口或页面空闲时再生成；滤镜节点按引用计数，没人用的最多留 32 个（原来 256 个），高光图缓存同比缩小
- 位移图和高光图只算描边带，内部的纯色区域直接填充（输出逐字节相同）
- 连续缩放（手风琴展开、拖动窗口）时，图在尺寸稳定 140ms 后再生成，而不是每个中间尺寸一张
- `GlassSurface` 的指针高光每帧最多更新一次，不再每次 `pointermove` 读布局；触摸不跟踪
- 复制档（Safari/Firefox 的 `LiquiBackdrop`）的位置测量合并到每帧一次

**性能建议**：

- 手机上的长列表、一屏几十块玻璃的页面，用 `glass="auto"`；要最稳的帧率直接 `lite`
- 小面积控件（按钮、开关）用 `GlassSurface material="frost"`，或者整页 `lite`
- 避免玻璃叠玻璃；浮动条（TabBar、NavigationBar）和弹层各用一块就够
- 用 `data-glass` 做 A/B 对比，不用改代码

**测量**：`npm run perf`（构建故事书后在 Chromium 里按 4×/6× CPU 降速、390×844 DPR 3 跑 `Overview/Performance → Stress`，记录首帧、长任务、位移图耗时、滚动帧时间、渲染通道数、缓存与滤镜数量，结果写到 `perf-results/`）。`--glass lite|off` 测其它模式。页面里在加载前设 `window.__LQ_PERF__ = true`，就能用 `window.__lqGlassStats()` 读到引擎计数。

## 无障碍

系统的辅助功能设置直接生效，也可以用属性强制（给应用自己的设置页用，Storybook 工具栏的 Contrast / Motion / Glass 就是这么模拟的）：

| 偏好                         | 媒体查询                               | 属性                                   | 效果                                                                                                       |
| ---------------------------- | -------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 降低透明度                   | `prefers-reduced-transparency: reduce` | `data-glass="off"`（或 `glass="off"`） | 所有玻璃换成实色材质，无模糊、无折射；着色按钮、徽标改成安静的实色底                                       |
| 增强对比度                   | `prefers-contrast: more`               | `data-contrast="more"`                 | 玻璃底下垫近不透明的底，加 1.5px 发丝边；次要、三级文字、分隔线、轨道加深；填充色再深一档；焦点环 3px 实线 |
| 减弱动态效果                 | `prefers-reduced-motion: reduce`       | `data-motion="reduce"`                 | 过渡、弹簧、`ActivityIndicator` 的转动都停掉（指示器改为缓慢的明暗脉动）；指针高光不再跟随                 |
| 强制颜色（Windows 高对比度） | `forced-colors: active`                | —                                      | 玻璃图层全部隐藏，用 `Canvas`/`CanvasText` 画边框，选中态用 `Highlight`，焦点环 `Highlight`                |

没有 `ThemeProvider glass` 作用域时，降低透明度由媒体查询决定（`full` → `off`）；写了 `glass` 就以它为准。属性可以放在任意祖先上（`<html>`、一个 `ThemeProvider` 的作用域都行），令牌用 `color-mix` 从继承来的 `--lg-label`、`--lg-bg` 推导，所以浅色、深色和嵌套主题都适用。

**对比度**（WCAG AA，正文 4.5:1）：

- 次要、三级文字在暗色下提亮（`--lg-secondary` 0.78、`--lg-tertiary` 0.56 的白），亮色的次要文字压深到 0.74。禁用态文字按规范不要求。
- 带文字的主题色填充（`prominent` 按钮、开启的 `Toggle`、`Switch`、`Checkbox`）取主题色的 86%（再混黑），文字在黑、白里按填充色的相对亮度选对比更高的那个：橙、绿、黄等亮色填充上是黑字，蓝、紫、红上是白字。需要浏览器支持相对颜色语法的 `xyz` 通道，不支持的浏览器保持白字。
- 主题色作文字（`--lg-accent-text`）在亮色表面上加深；黄色不是单纯变暗（那会变成芥末色、橄榄色），而是把色相转向橙并压一点亮度，得到深琥珀色，在白底上 ≥ 4.5:1。
- 毛玻璃盖在亮照片上，文字对比度本来就取决于背景，普通模式下不保证 AA；需要保证就用增强对比度或 `glass="off"`。直接写在照片上（不在玻璃里）的文字不在组件的控制范围内。

**键盘与语义**：Radix 提供的组件沿用它的行为；自己实现的 `TabBar`、`PageControl`、`Stepper`、`OTPField`、`Meter`、`NumberField` 都有键盘操作和对应的 ARIA 角色，由 `e2e/a11y.spec.ts` 覆盖。所有可聚焦的组件都有 `:focus-visible` 焦点环。`Popover` 有名字（标题优先，其次触发器），`Select` 在 `Field` 里取标签作名字，`Avatar` 没有图片和名字时是装饰性的，可滚动的 `ScrollArea` 可以用键盘到达，`Combobox` 无结果时读作 status。

**测试**：`npm run test:browsers` 里的 `e2e/a11y.spec.ts`（只跑 Chromium）用 `@axe-core/playwright` 把每个故事在亮、暗两种外观下扫一遍（WCAG 2.0–2.2 A/AA 加最佳实践；整页规则 `region`、`landmark-one-main`、`page-has-heading-one`、`heading-order` 除外，单个组件没有页面结构），主要故事再在增强对比度、`glass="off"`、`lite`、减弱动态下各扫一遍，并检查键盘操作和上表各项偏好的实际效果。`npm run a11y` 构建故事书后输出按规则汇总的违规表（`--themes`、`--globals "contrast:more"`、`--filter`、`--out`）。

## 主题

令牌是 CSS 变量，亮色写在 `:root`，暗色写在 `.dark` 和 `[data-theme="dark"]`。

颜色、圆角、阴影、字体、字号和间距都可以覆盖：

```css
:root {
  --lg-accent: #0066cc; /* 主题色，见下一节；白字对比度约 5.6:1 */
  --lg-radius-card: 28px;
  --lg-tint-core: rgba(255, 255, 255, 0.76);
  --lg-tint-edge: rgba(255, 255, 255, 0.28);
}
```

已接入 Tailwind 的项目可以继续用自己的引擎：

Tailwind v4：

```css
@import 'tailwindcss';
@import 'liquid-glass-elements/tokens.css';
@import 'liquid-glass-elements/theme.css';
```

之后可以使用 `text-label`、`bg-accent`、`rounded-card`、`shadow-glass`、`p-lg`、`text-body` 等工具类，以及 `dark:` 变体。

Tailwind v3：

```js
// tailwind.config.js
import preset from 'liquid-glass-elements/preset'

export default {
  presets: [preset],
  content: ['./src/**/*.{ts,tsx}'],
}
```

预设只映射变量，不包含预编译的组件样式。组件外观仍来自 `liquid-glass-elements/styles.css`。发布的 CSS **不包含** Tailwind preflight，避免重置宿主页面。

对比度：实心主按钮使用 `#0066cc` 配白字；危险实心按钮使用 `#d70015`。玻璃中心的染色在纯黑底上仍能让 `#1c1c1e` 正文超过 4.5:1。暗色材质同理，保证浅色文字。次要说明文字使用 `#3a3a3c` / `#e5e5ea`，而不是系统里偏淡、经常不达标的 60% 标签色。

### 首屏不闪（ThemeScript）

`theme="system"` 和 `glass="auto"` 要靠浏览器才知道答案。只用 `ThemeProvider` 时，服务端按亮色渲染、水合后再切，深色系统上会闪一下白。在 `<head>` 里放 `<ThemeScript />`（类似 next-themes 的内联阻塞脚本，不用 cookie），它在首帧之前给 `<html>` 写好 `data-theme`、`dark` 类、`color-scheme`、`data-glass`（`auto` 与 `detectGlassMode()` 同样判断）和「增强对比度」时的 `data-contrast="more"`；`ThemeProvider` 水合时直接沿用，不会有水合不一致。

- `storageKey`：在 localStorage 里记住用户的选择（`light` / `dark` / `system`），脚本和 `ThemeProvider` 用同一个键；`useTheme()` 返回 `{ theme, setting, setTheme }`，`setTheme('dark')` 会保存并同步其他标签页。
- `<html>` 要加 `suppressHydrationWarning`（只影响这一个元素的属性）。CSP 严格时传 `nonce`。
- 不是 React 渲染的 `<head>`（Vite、纯 HTML、模板引擎）用 `getThemeScript(options)` 拿到同一段脚本字符串，放进 `<head>` 最前面的 `<script>`。纯 HTML 可以把它的输出原样贴进去；Vite 用 `transformIndexHtml` 注入：

```ts
// vite.config.ts
import { getThemeScript } from 'liquid-glass-elements/utils'
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'lg-theme-script',
      transformIndexHtml: () => [
        {
          tag: 'script',
          children: getThemeScript({ theme: 'system', glass: 'auto', storageKey: 'lg-theme' }),
          injectTo: 'head-prepend',
        },
      ],
    },
  ],
})
```

### 主题色（Accent）

和 iOS 的 App 主题色一样：只有一个来源 `--lg-accent`（默认是系统蓝），其余全部由它用 CSS 推导，不需要 JS。

**用法 1：`ThemeProvider`**

```tsx
import { ThemeProvider } from 'liquid-glass-elements'

<ThemeProvider accent="purple">...</ThemeProvider>        // 系统色预设
<ThemeProvider accent="#ff4d00">...</ThemeProvider>       // 任意 CSS 颜色
<ThemeProvider accent="orange" theme="system">...</ThemeProvider> // 同时设置外观：light | dark | system
<ThemeProvider accent="green" tintSwitch>...</ThemeProvider>      // 让 Switch 也跟随主题色（iOS 默认是绿色）
```

- 预设：`blue purple pink red orange yellow green mint teal cyan indigo brown graphite`，亮色与暗色值取自 HIG 的系统颜色（例如紫色 `#af52de` / `#bf5af2`）。
- 作用域可以嵌套，最内层生效；内层没设置的项继承外层。Provider 只渲染一个 `display: contents` 的包装，不产生盒子。
- 菜单、弹出层、对话框、提示这些走 Portal 的内容，会渲染到带有同样主题色/外观的宿主节点里，所以也是同样的颜色。
- 自定义颜色的暗色变体默认自动调亮（也可以用 `accentDark` 指定）；填充色上的文字（黑或白）按明度自动选择（也可以用 `accentOn` 强制）。

**用法 2：纯 CSS / 任意元素**

```html
<div data-accent="teal">...</div>
<div data-accent="custom" style="--lg-accent: #ff4d00">...</div>
<html data-accent="pink">
  ...
</html>
```

```tsx
import { accentStyle } from 'liquid-glass-elements'

<div style={accentStyle('#ff4d00')}>...</div>             // 自定义颜色
<div style={accentStyle('#ff4d00', { dark: '#ff7a3d' })}> // 指定暗色变体
```

自己写 CSS 类时，请同时设置 `--lg-accent` 和 `--lg-accent-dark`（或者用 `data-accent="custom"`，此时暗色自动推导），否则暗色会沿用外层的值。

**推导规则**

| 变量                                                               | 含义                                                                              |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `--lg-accent`                                                      | 亮色下的主题色（你设置的唯一来源）                                                |
| `--lg-accent-dark`                                                 | 暗色变体；预设是 Apple 的暗色值，其他颜色自动调亮（oklch 明度 +0.05，彩度 ×1.04） |
| `--lg-accent-ui`                                                   | 当前外观下实际使用的颜色（亮 / 暗二选一）                                         |
| `--lg-accent-text`                                                 | 用作文字的版本：亮色下明度封顶 0.7，黄色之类不会糊在白底上                        |
| `--lg-accent-on`                                                   | 填充色上的文字：oklch 明度 > 0.82 用黑色（黄色），否则白色                        |
| `--lg-accent-hover` / `-pressed`                                   | 悬停提亮 12%；按下向黑（亮色）/ 白（暗色）混合 16%                                |
| `--lg-accent-subtle` / `-subtle-strong` / `-border` / `-selection` | 14% / 24% / 34% / 30% 透明度的染色                                                |
| `--lg-focus-ring`                                                  | 两层焦点光环（75% 和 22%）                                                        |

`--lg-blue`、`--lg-blue-fill`、`--lg-blue-bright` 保留为别名（组件用的就是它们）。`accent-color`、`caret-color` 和文字选中色在作用域内也跟随主题色。链接可以用 `.lg-link`。

**降级**：不支持 `color-mix` 的浏览器用亮色主题色、白字和单层焦点环；支持 `color-mix` 但不支持相对颜色（`oklch(from …)`）的浏览器，暗色变体取你给的值、不自动调亮，文字色固定为白色。

**Tailwind**：`bg-accent`、`text-accent`、`ring-accent` 等跟随主题色；另有 `accent-text`、`accent-fill`、`accent-on`、`accent-hover`、`accent-pressed`、`accent-subtle`、`accent-border`（v4 的 `theme.css` 和 v3 的 preset 都有）。

**Storybook**：工具栏有 Accent 切换（全部预设加一个自定义色），`Overview/Accent colors` 展示同一组控件在不同主题色下的样子。

不随主题色变化的：危险红、成功绿、警告橙（Badge、Meter 的语义色），以及默认绿色的 Switch。

## 组件

| 组件                        | 系统里的对应物                                                                                                                                |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                    | `.glass` / `.glassProminent` 胶囊。变体：`glass`、`prominent`、`tinted`、`plain`、`destructive`。尺寸：`mini`、`sm`、`md`、`lg`、`xl`、`icon` |
| `Input`                     | 搜索栏式胶囊玻璃字段                                                                                                                          |
| `Textarea`                  | 大圆角玻璃文本区                                                                                                                              |
| `Checkbox`                  | 圆形选择控件，选中后变为强调色并弹出对勾                                                                                                      |
| `Switch`                    | 51×31 轨道，白色玻璃旋钮弹簧滑动                                                                                                              |
| `Select`                    | 胶囊弹出按钮 + 玻璃菜单                                                                                                                       |
| `Badge`                     | 小胶囊。`neutral`、`accent`、`success`、`warning`、`danger`                                                                                   |
| `Card`                      | 内容层上的小组件 / 分组表面（regular 材质）                                                                                                   |
| `Tabs`                      | 分段控件，选中项有弹簧滑块                                                                                                                    |
| `Dialog`                    | `appearance="alert"` 为系统警告框；`sheet` 为更大的玻璃面板                                                                                   |
| `Tooltip`                   | macOS 帮助标签式小玻璃泡。需要 `TooltipProvider`                                                                                              |
| `Toolbar`                   | 多个图标共享一块浮动玻璃，而不是玻璃叠玻璃                                                                                                    |
| `TabBar`                    | 浮在内容上方的标签栏，带图标、文字和滑动选中块                                                                                                |
| `DatePicker` / `Calendar`   | iOS 内联日历（`UIDatePicker` `.inline`）放进玻璃弹出层；单选和范围，`variant="compact"` 是 `.compact` 小按钮；`withTime` 带时间，点标题选年月 |
| `TimePicker`                | iOS 时间滚轮（`UIDatePicker` `.time`）：输入框、紧凑按钮或内联；按语言 12 / 24 小时，`minuteStep` 分钟步长                                    |
| `Table`                     | 数据表格：`grouped`（内嵌分组，像设置）或 `plain`（通栏）；排序表头、多选（全选 / 半选、Shift 区间）、吸顶表头、空状态                        |
| `Pagination`                | 玻璃胶囊里的页码；`compact` 只显示「3 / 12」                                                                                                  |
| `Drawer`                    | 左右侧抽屉（`Sheet` 的侧边形态），可拖动关闭；底部抽屉用 `Sheet`                                                                              |
| `Breadcrumb`                | 面包屑路径；`glass` 变体是浮动玻璃路径栏                                                                                                      |
| `Empty` / `EmptySearch`     | `ContentUnavailableView`：图标、标题、说明、操作按钮                                                                                          |
| `Skeleton` / `SkeletonText` | 加载占位，带缓慢的光泽扫过；减弱动态效果时静止                                                                                                |
| `GlassSurface` / `Glass`    | 上面所有表面的原语                                                                                                                            |

交互控件支持键盘：按钮和工具栏按钮是原生 `button`，开关 / 复选框 / 分段 / 菜单 / 对话框由 Radix 提供焦点和方向键，标签栏额外支持左右方向键、Home 和 End。

### 日期、表格与状态组件

**DatePicker / Calendar**。日历用原生 `Intl` 排版月份、星期和无障碍朗读名称，不依赖日期库；`locale="zh-CN"` 时周一开头、按钮文案为中文，`en-US` 周日开头（也可用 `weekStartsOn` 指定）。今天用强调色字，选中的日子是强调色淡底圆，若正好是今天或范围的两端则是实心强调色圆。

```tsx
import { Calendar, DatePicker, Field, FieldLabel } from 'liquid-glass-elements'

<Field name="checkin">
  <FieldLabel>入住日期</FieldLabel>
  <DatePicker locale="zh-CN" value={date} onValueChange={setDate} min={new Date()} />
</Field>

<DatePicker mode="range" value={range} onValueChange={setRange} />   // { from, to }
<DatePicker variant="compact" aria-label="开始" />                     // iOS 紧凑样式
<Calendar value={date} onValueChange={setDate} isDateDisabled={(d) => d.getDay() === 0} />
```

- 主要属性：`mode`（`single` / `range`）、`value` / `defaultValue` / `onValueChange`、`locale`、`weekStartsOn`、`min` / `max`、`isDateDisabled`、`formatOptions`（触发器上的日期格式，默认 `dateStyle: 'medium'`）、`closeOnSelect`、`open` / `onOpenChange`、`name`（表单提交 `YYYY-MM-DD`，范围另有 `name-end`）。
- 键盘（WAI-ARIA 日期网格）：方向键按天 / 按周移动，Home / End 到本周首尾，PageUp / PageDown 换月（加 Shift 换年），Enter / Space 选中。打开时焦点落在已选日期（或今天）。
- 放在 `Field` 里会自动关联标签、说明和错误；单独使用时给 `aria-label`。
- 带时间：`withTime` 在日历下面加一排时间滚轮，值带上时间（`onValueChange` 给 `Date`，字符串写 `'YYYY-MM-DDTHH:mm'`，表单提交同样格式）；`minuteStep`、`hourCycle`（12 / 24，默认按语言）、`defaultTime`（没选时间时的起点，默认 `09:00`）。选日期不改时间，弹层默认不自动关。
- 选年月：点日历标题（「2026年12月 ›」）切换成月份、年份两个滚轮（`role="spinbutton"`，方向键、PageUp / PageDown、Home / End），Enter 回到日期并聚焦，Esc 只退回日期而不关闭弹层。`Calendar defaultView="months"` 直接显示滚轮。
- 辅助函数：`toISODate`、`parseISODate`、`toISODateTime`、`parseISODateTime`、`weekStartFor`（都在 `liquid-glass-elements/utils`，服务端可用）。

**TimePicker**。单独的时间选择，值是 `'HH:mm'` 字符串（与时区无关，服务端渲染安全）：

```tsx
<TimePicker aria-label="闹钟" value={time} onValueChange={setTime} minuteStep={5} />  // 输入框 + 弹层
<TimePicker variant="compact" locale="zh-CN" />                                        // iOS 灰色小按钮
<TimePicker variant="inline" locale="de-DE" />                                         // 直接放滚轮，24 小时
```

- 小时、分钟（和 12 小时制的上午 / 下午）各是一个滚轮：可以滑动、点选上下两行，或用键盘（↑↓ 一格，PageUp / PageDown 五格，Home / End 到头）。中文、日文、韩文把「上午 / 下午」放在前面。
- `hourCycle` 覆盖语言默认，`name` 提交 `HH:mm`，放在 `Field` 里自动关联标签。辅助函数 `parseTime`、`toISOTime`、`formatTime`、`hourCycleFor`。

**Table**。用法与 HTML 表格一一对应：`Table`、`TableHeader`、`TableBody`、`TableFooter`、`TableRow`、`TableHead`、`TableCell`、`TableCaption`、`TableEmpty`。

```tsx
<Table variant="grouped" stickyHeader maxHeight={360} scrollLabel="步道">
  <TableHeader>
    <TableRow>
      <TableHead sort={sort} onSort={setSort}>
        名称
      </TableHead>
      <TableHead align="end">里程</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {sortRows(rows, 'name', sort).map((r) => (
      <TableRow key={r.id} selected={picked.has(r.id)}>
        <TableCell>{r.name}</TableCell>
        <TableCell align="end" muted>
          {r.miles}
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

- `TableHead` 给了 `sort` 或 `onSort` 就变成排序按钮，并写 `aria-sort`；`sortRows(rows, key, direction, locale?)` 能比较数字、日期和文字（按语言排序、数字自然排序）。
- 多选（可选，不写就和以前一样）：`<Table selectable selectedKeys={keys} onSelectionChange={setKeys}>`，每个 `TableRow` 给 `value`（行的键）。表格自动在最前面加一列复选框：表头是全选（全部选中 / 部分选中显示「−」/ 未选），Shift 点击（或 Shift + 空格）选中上一次点的行到这一行之间的区间，空格切换当前复选框。顺序按屏幕上的行（排序、筛选之后也对），不在屏幕上的已选键会保留。也可以不受控：`defaultSelectedKeys`。复选框名称默认是「Select + 第一列文字」，中文用 `selectLabel` / `selectAllLabel`。`TableEmpty` 的 `colSpan` 会自动加上复选框那一列。纯函数 `nextSelection`、`toggleAllSelection`、`selectAllState` 可单独使用。
- 只想画选中样式：`TableRow selected` 画强调色淡底，自己放一列 `Checkbox`。
- 有 `maxHeight` 时表格在自身内部滚动，滚动区域可用 Tab 聚焦并有名称（`scrollLabel`）；`stickyHeader` 让表头吸顶并磨砂。
- 空状态：`<TableEmpty colSpan={n}><Empty … /></TableEmpty>`。`density="compact"` 行高 44pt。

**Pagination**。`<Pagination count={12} page={page} onPageChange={setPage} />`，页码从 1 开始。`siblings`、`boundaries` 控制省略号两侧显示几页，`variant="compact"` 只显示「上一页 · 3 / 12 · 下一页」，`locale="zh-CN"` 用中文朗读名称，一页里有多个分页时用 `aria-label` 区分。`paginationRange(page, count)` 可单独拿来算要显示的页码。

**Drawer**。`Sheet` 已经有底部弹层（带拖拽把手）和右侧面板，`Drawer` 不重复造：它就是 `Sheet` 的侧边形态，增加了左侧、`size` 宽度和不带把手的默认值。

**拖动关闭（Sheet / Drawer）**。底部弹层往下拖、左侧抽屉往左拖、右侧抽屉往右拖：面板跟手移动，遮罩随之变淡；超过尺寸的约 28% 或快速一甩就关闭（从松手的位置继续飞出去），否则弹回；往反方向拖有橡皮筋阻尼。鼠标、触摸、触控笔都可以；按在按钮、输入框、滑块等控件上不会触发拖动，可滚动内容里只有滚到顶再往下拉才拖面板（触摸时从把手或标题处拖）。「减弱动态效果」下不做飞出和回弹动画。`draggable={false}` 只关掉拖动；`dismissible={false}` 连 Esc 和点外部也不关闭，只能由代码关。Esc、点遮罩、焦点锁定不受影响。

```tsx
<Drawer>
  <DrawerTrigger asChild>
    <Button>菜单</Button>
  </DrawerTrigger>
  <DrawerContent side="left" size={320}>
    <DrawerHeader>
      <DrawerTitle>设置</DrawerTitle>
    </DrawerHeader>
    <DrawerBody>…</DrawerBody>
  </DrawerContent>
</Drawer>
```

**Breadcrumb**。`Breadcrumb`（`nav`，默认名称 “Breadcrumb”）> `BreadcrumbList` > `BreadcrumbItem` + `BreadcrumbSeparator`；链接用 `BreadcrumbLink`（`asChild` 可换成路由的 `Link`），当前页用 `BreadcrumbPage`（`aria-current="page"`），折叠的中间层用 `BreadcrumbEllipsis` 放进 `DropdownMenuTrigger`。`variant="glass"` 是浮动玻璃路径栏。

**Empty**。`<Empty icon={…} title="没有邮件" description="…" actions={<Button>刷新</Button>} />`，`variant="card"` 放在内容材质上，`headingAs` 改标题层级。`<EmptySearch query="…" locale="zh-CN" />` 是 `ContentUnavailableView.search`。

**Skeleton**。`<Skeleton shape="circle" />`、`<Skeleton width="60%" />`、`<SkeletonText lines={3} />`。占位本身 `aria-hidden`，请在加载中的区域上写 `aria-busy="true"` 和名称。光泽在「减弱动态效果」（媒体查询或 `data-motion="reduce"`）下关闭，也可以 `animate={false}`。

这些组件沿用现有的令牌、强调色和玻璃模式：日历弹出层、分页和玻璃面包屑是玻璃（跟随 `full` / `lite` / `off`），表格、空状态和骨架屏在内容层（`off` 和「降低透明度」下是实心材质）；高对比度和强制颜色模式下选中日期、当前页、选中行用系统高亮色。

## 新增一个组件

1. 建目录 `src/components/Name/`，包含 `Name.tsx`、`Name.stories.tsx`、`Name.test.tsx`、`index.ts`。
2. 用 `forwardRef` 暴露根节点。交互面优先用 `GlassSurface`，不要在玻璃里再套一层完整玻璃（工具栏和分段控件就是这样做的）。
3. 变体交给 `cva`，外部 `className` 交给 `cn()`。
4. 在 `src/index.ts` 导出组件和类型。
5. 故事放在彩色或照片背景上（Storybook 装饰器已经提供山谷、海岸、网格和色带，以及明暗切换）。
6. 为渲染和一次键盘或指针交互写 Vitest 测试。
7. 跑 `npm test`、`npm run lint`、`npm run build`。

## 脚本

| 命令                          | 作用                                                                                          |
| ----------------------------- | --------------------------------------------------------------------------------------------- |
| `npm run build`               | Vite library 模式产出 ESM、CJS、`dist/styles.css` 和 `.d.ts`                                  |
| `npm test`                    | Vitest + Testing Library                                                                      |
| `npm run lint`                | ESLint                                                                                        |
| `npm run format`              | Prettier                                                                                      |
| `npm run typecheck`           | `tsc --noEmit`                                                                                |
| `npm run storybook`           | 本地故事书，端口 6006                                                                         |
| `npm run build-storybook`     | 静态故事书                                                                                    |
| `npm run test:browsers`       | 构建故事书，Playwright 跨浏览器冒烟测试（Chromium、WebKit、Firefox）                          |
| `npm run test:browsers:shots` | 每个浏览器的亮/暗截图，写到 `browser-shots/`                                                  |
| `npm run test:visual`         | 构建故事书，把 33 个故事的 94 张截图与 `e2e/__screenshots__` 逐像素比对（Chromium，仅 Linux） |
| `npm run test:visual:update`  | 同上，但重写基线截图（有意改了外观之后用）                                                    |
| `npm run perf`                | 手机尺寸性能测量（Chromium，CPU 降速），结果写到 `perf-results/`                              |
| `npm run a11y`                | 构建故事书，用 axe 扫每个故事，按规则汇总违规                                                 |
| `npm run manifest`            | 重新生成复制源码用的 `cli/manifest.json`（`manifest:check` 只检查）                           |
| `npm run test:copy`           | 新建 Vite 应用，用 CLI 复制组件、构建并在 Chromium 里检查（复制源码的端到端测试）             |
| `npm run test:next`           | 构建并运行 `examples/nextjs`（Next 16 App Router），在 Chromium 里检查水合警告和玻璃折射      |
| `npm run test:next:copy`      | 全新 `create-next-app` + CLI `init`/`add`，同样的检查                                         |
| `npm run size`                | 包体积检查（先 `npm run build`）：对照 `size-budget.json` 的 gzip 预算，超出则失败            |

## 视觉回归测试与 CI

### 视觉回归测试

`npm run test:visual` 用 Playwright 的 `toHaveScreenshot` 把 Storybook 里的故事逐像素比对到 `e2e/__screenshots__/` 里提交的基线图。改了材质、折射、边缘光、圆角、间距或主题色，没打算改的地方就会变红。

**覆盖范围**（94 张，约 6.8 MB）：33 个主要故事各有亮色、暗色两张（按钮、开关、滑块、选择器、菜单、弹出层及其尖角、对话框、Sheet、ActionSheet、Toast、导航栏、标签栏、列表、卡片、玻璃材质总览、主题色总览等）；6 个故事再各加 `lite`、`off` 两种玻璃模式；`lite` 暗色、`off` 暗色各一张；3 个故事各加三种主题色（橙色、紫色暗色、自定义品牌色）；照片壁纸 3 张；「增强对比度」亮暗各一张。快照名是 `<故事 id>--<标签>.png`，例如 `overlays-popover--open--lite.png`。

**为什么结果是稳定的**：

- 只在 Chromium 上比对。WebKit 和 Firefox 的无头版本画不出背板模糊，截图里玻璃是透的，对它们只做冒烟测试。
- 字体换成仓库里自带的 Inter 子集（`e2e/fonts/`），所以开发机和 CI 上装了什么系统字体都不影响。
- 关闭动画、打开「减弱动态效果」、隐藏光标，并等字体、壁纸图片、玻璃引擎的位移图都就绪后才截图。
- 壁纸默认用色条（`stripes`）：纯色硬边最容易暴露折射、着色和边缘光的变化，PNG 也小得多。照片壁纸只用在 3 张里。
- 阈值：单像素颜色容差 0.15，最多 80 个像素可以不同。用的是像素个数而不是比例，否则 900×720 画面里一个滑块轨道粗了 2px 也会漏过。不重试：只有重试才能通过的截图测试说明它不稳定。

**基线必须在 Linux 上生成。** CI 跑在 Ubuntu 上，不同操作系统的字体栅格化和抗锯齿不一样，在 Windows 或 macOS 上生成的基线放到 CI 上会全部对不上。所以非 Linux 上这些测试会自动跳过。三种方式生成或更新基线：

1. 在 Linux 或 WSL 里：`npm ci && npx playwright install --with-deps chromium && npm run test:visual:update`。
2. 用官方 Playwright Docker 镜像（版本要和 `package.json` 里固定的 `@playwright/test` 一致，现在是 1.65.2）：

   ```bash
   docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.65.2-noble \
     bash -c "npm ci && npm run test:visual:update"
   ```

3. 没有 Linux 环境：在 GitHub 的 Actions 页选 **Update visual baselines**，Run workflow（勾上 `commit` 会直接把新基线提交到当前分支；否则从运行结果下载 `visual-baselines` 这个 artifact）。

**更新流程**：有意改了外观 → `npm run test:visual` 看哪些变红 → 打开 `playwright-report/`（或 `test-results/visual/*/`，里面有 expected、actual、diff 三张图）确认变化就是想要的 → `npm run test:visual:update` → 把变化的 `.png` 一起提交，评审时看图。新增故事时，把 id 加到 `e2e/visual.spec.ts` 的 `MAIN` 里再更新基线；故事改名或删除时，那个文件里的 `pinned stories exist` 用例会失败，提醒你同步。

### CI（GitHub Actions）

`.github/workflows/ci.yml` 在推送到 `main`、提给 `main` 的 PR 和手动触发时运行，同一分支上有新提交会取消还在跑的旧任务。依赖用 `npm ci` 并缓存 npm，Playwright 浏览器按锁文件缓存；`@playwright/test` 在 `package.json` 里固定为精确版本，第一个任务会检查这一点。

| 任务                             | 内容                                                                                                                                                                                             |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Typecheck · lint · unit · build  | `tsc --noEmit`、ESLint、Prettier、清单检查、Vitest、库构建、`npm pack --dry-run`                                                                                                                 |
| Build Storybook                  | 构建一次静态故事书，作为 artifact 给后面的浏览器任务用                                                                                                                                           |
| Browser tests · Chromium         | 冒烟、主题色/玻璃模式测试和 axe 无障碍测试（`chromium` 与 Safari UA 两个项目）                                                                                                                   |
| Visual regression · Chromium     | `npm run test:visual` 的 94 张截图比对                                                                                                                                                           |
| Browser tests · webkit / firefox | WebKit、Firefox 冒烟（矩阵，互不影响）                                                                                                                                                           |
| Copy-paste CLI · fresh Vite app  | `npm run test:copy`：全新 Vite 应用 + CLI `init`/`add`，构建并检查玻璃折射                                                                                                                       |
| Next.js · example and copy-paste | `examples/nextjs` 的生产构建和 dev 服务器，全新 `create-next-app` 的复制源码，三个时区下检查水合警告                                                                                             |
| Bundle size                      | `npm run size`：体积表写进任务摘要（Summary），超预算报错并失败，接近预算（95% 以上）给警告                                                                                                      |
| React 18.2.0 / 18.3.1            | 装上 React 18 的运行时和类型，跑 `tsc --noEmit` 和全部单元测试（矩阵）                                                                                                                           |
| Next.js 14 / 15 · packed tarball | `node scripts/next-smoke.mjs compat --next 14` 或 `15`：示例页面装进全新应用（Next 14.2 + React 18.3、Next 15.5 + React 19），打包好的 tarball 安装，`next build` + `next start` + Chromium 检查 |

失败时会上传 artifact：Playwright 的 HTML 报告和 trace（`playwright-report-*`），视觉回归的 expected / actual / diff 图片（`playwright-visual-diffs`，保留 14 天）。另有手动触发的 `update-visual-baselines.yml`，在 CI 同款的 Ubuntu 上重新生成基线。

**包体积预算**。`scripts/size.mjs` 用 esbuild 像应用打包器那样从 `dist/` 打包（压缩、摇树、遵守 `sideEffects`，`react` / `react-dom` 作为外部依赖，Radix 等依赖算在内），再计算 gzip 和 brotli；CSS 按发布的文件计算。预算写在 `size-budget.json`（gzip，单位 kB），覆盖：完整引入主入口、`liquid-glass-elements/utils`、只引入 `Button`（检验摇树）、`ThemeProvider + Button + Dialog`、`styles.css`。预算比设定时的实测大约 12%；有意增大体积时，在同一个改动里调高对应预算，并在 PR 里说明原因。

**依赖自动更新**。`.github/dependabot.yml` 每周一检查根目录 npm、`examples/nextjs` 和 GitHub Actions。Storybook、Playwright、Radix 各自成组，其余开发依赖和运行依赖的次要 / 补丁版本各合成一个 PR，运行依赖的大版本单独提 PR。Playwright 升级可能改变渲染：在该 PR 里编辑 `e2e/.update-baselines` 重新生成视觉基线，版本仍保持精确固定。

## 版本与发布

版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。目前是 `0.x`：API 仍在调整，次版本号（`0.1.0` → `0.2.0`）可能包含不兼容改动，修订号（`0.1.0` → `0.1.1`）只做兼容的修复。到 `1.0.0` 之后，不兼容改动只出现在主版本号。每次发布的内容记在 [CHANGELOG.md](./CHANGELOG.md)（Keep a Changelog 格式）。

发布由 GitHub Actions 完成（`.github/workflows/release.yml`）：推送 `v*` tag 后，它检查 tag 和 `package.json` 的版本一致，跑 typecheck、lint、单元测试、构建和包体积检查，用 [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers)（OIDC，不需要 npm token）执行 `npm publish --provenance --access public`，再用 CHANGELOG 里这个版本的段落创建 GitHub Release。`package.json` 的 `publishConfig` 设为 `access: public`；provenance 只在 CI 里打开（命令行的 `--provenance`），因为它需要 GitHub Actions 的 OIDC 身份，本机发布时打开会报错。

发布步骤：

1. 把 `CHANGELOG.md` 里 `[Unreleased]` 下的条目移到新版本标题下（`## [x.y.z] - YYYY-MM-DD`），写上日期。
2. 升版本号：`npm version minor --no-git-tag-version`（或 `patch` / `major`；`0.x` 阶段的不兼容改动用 `minor`），再 `npm run manifest` 同步 `cli/manifest.json`。
3. 看包里有什么：`npm pack --dry-run`。应该只有 `dist/`、`cli/`（CLI 和清单）、组件源码 `src/components`、`src/lib`、`src/theme`、`src/vendor`、`src/styles`、`src/preset.ts`（复制源码模式用，不含测试和故事）、`README.md`、`LICENSE`、`CHANGELOG.md` 和 `package.json`。
4. 提交、打 tag、推送：

   ```bash
   git commit -am "release: vX.Y.Z"
   git tag vX.Y.Z
   git push origin main --follow-tags   # 或 git push origin main && git push origin vX.Y.Z
   ```

5. 在 Actions 里看 “Release” 工作流；成功后 npm 上会出现新版本（带 provenance 标记），GitHub 上会出现同名 Release。

**首次发布与 Trusted Publisher 配置**。npm 只能给已经存在的包配置 Trusted Publisher，所以第一个版本要在本机手动发布一次：

```bash
npm login                      # 浏览器里登录 npmjs.com
npm whoami
npm publish --dry-run          # 先确认要发的内容
npm publish --access public    # prepublishOnly 会先跑 typecheck、测试和构建
```

`prepublishOnly` 还会先跑 `scripts/check-eol.mjs`：要发布的文本文件里有 CRLF 换行就报错（CLI 的 shebang 在 macOS / Linux 上会坏，复制进项目的源码也会带上 CRLF）。仓库的 `.gitattributes` 强制 LF，Windows 上 `core.autocrlf=true` 的检出也一样。

本机发布不带 provenance（没有 CI 的 OIDC 身份），这是正常的；从下一个版本起由 CI 发布，就会带上。

然后在 npmjs.com 打开包的 **Settings → Trusted Publisher → GitHub Actions**，填写：Organization or user `kejie1`，Repository `liquid-glass-ui`，Workflow filename `release.yml`，Environment 留空。保存后，后续版本都走上面的 tag 流程。之后可以在同一页把 **Publishing access** 改为 “Require two-factor authentication and disallow tokens”，只允许 Trusted Publishing 发布。

## 规格来源

数值能在公开文档里对上的，按文档；文档没给数字的，按 Apple 新闻稿图片和 liqui 在同一参考上调过的光学默认值，并在这里标明是近似。

| 项目                                                                                                     | 来源                                                                                                                               | 取值                                                                                                                  |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Liquid Glass 只用于控件和导航；内容层用标准材质                                                          | [HIG Materials](https://developer.apple.com/design/human-interface-guidelines/materials)                                           | 卡片不用透镜                                                                                                          |
| regular：模糊并调整亮度，保证文字可读；clear：高透明，只用于丰富背景；明亮背景上 clear 可加 35% 暗色压暗 | 同上                                                                                                                               | `frost` 0.32 / 0.06 / 0.72。0.32 比 liqui 默认 0.54 更透，为了让标签栏里的照片仍能读出来，接近 Apple Music 标签栏海报 |
| 玻璃本身没有固有颜色；主要按钮用强调色铺底；破坏性用系统红；工具栏和标签栏默认单色                       | [HIG Color](https://developer.apple.com/design/human-interface-guidelines/color)                                                   | 实心 `#007AFF` / `#FF3B30`（浅色），暗色 `#0A84FF` / `#FF453A`                                                        |
| 标签色                                                                                                   | UIKit 系统色（HIG 指向的系统色，未在 HIG 正文给出十六进制）                                                                        | 浅色 label `#000`，secondary `rgba(60,60,67,0.6)`；暗色 `#fff` 与 `rgba(235,235,245,0.6)`                             |
| 开关轨道的绿                                                                                             | 同上，systemGreen                                                                                                                  | `#34C759` / `#30D158`                                                                                                 |
| 正文字号                                                                                                 | [HIG Typography](https://developer.apple.com/design/human-interface-guidelines/typography)，iOS Large（默认）                      | Body / Headline 17/22，Title 3 20/25，Footnote 13/18，Caption 12/16                                                   |
| 字体                                                                                                     | 同上，San Francisco；网页不能再分发 SF                                                                                             | `-apple-system, BlinkMacSystemFont, system-ui`                                                                        |
| 按钮点击区域至少 44×44 pt；必须有按下态；主要样式用强调色，一屏一到两个                                  | [HIG Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)                                               | 默认高度 44px，按下 `scale(0.97)`                                                                                     |
| 更小的按钮尺寸                                                                                           | HIG 只在 visionOS 表里公布了 28/32/44/52/64 pt                                                                                     | mini 28、sm 34、lg 50、xl 56 是近似，默认仍是 44                                                                      |
| 胶囊按钮                                                                                                 | [Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass) 与 WWDC25 session 323 | `radius` 大到半高即变成胶囊                                                                                           |
| 开关在列表里；复选框是 macOS 的小方框                                                                    | [HIG Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles)                                               | 复选框 20px、圆角 5px（圆角未公布，近似）                                                                             |
| 开关尺寸 51×31                                                                                           | HIG 未给；沿用 UIKit `UISwitch` 的长期尺寸                                                                                         | 近似                                                                                                                  |
| 分段控件等宽、iPhone 上大约不超过五个                                                                    | [HIG Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls)                         | `Tabs`                                                                                                                |
| 标签栏浮在内容上，内容从底下透出；用来导航而不是放操作                                                   | [HIG Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)                                             | `TabBar`                                                                                                              |
| 工具栏图标不要再套一圈边框；主要操作单独用 prominent，放在末尾                                           | [HIG Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)                                             | `Toolbar`                                                                                                             |
| 文本框是矩形，占位符提示用途                                                                             | [HIG Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields)                                       | 圆角 12px（未公布，近似）                                                                                             |
| 警告框：标题、可选说明、最多三个按钮；Cancel 在前，默认操作在后                                          | [HIG Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts)                                                 | 宽度 270px 来自 UIKit 惯例，HIG 未写                                                                                  |
| 警告框、弹出层用 regular，因为文字多                                                                     | HIG Materials                                                                                                                      | `Dialog`、`Tooltip`、`Select` 菜单                                                                                    |
| 折射、Snell n=1.5、SDF、LUT、LRU、分色、烘焙高光、`LiquiBackdrop`                                        | [liqui.design Glass](https://liqui.design/docs/handbook/glass)，MIT                                                                | `src/vendor/liqui/`                                                                                                   |
| 按钮 bezel 11、折射约 48；菜单 bezel 更大                                                                | liqui 组件默认值，对着系统控件调过                                                                                                 | 见 `GlassSurface` 的 `BEZEL` / `REFRACTION`                                                                           |
| 减少动效、减少透明度                                                                                     | HIG Materials，以及系统辅助功能                                                                                                    | `prefers-reduced-motion` / `prefers-reduced-transparency`                                                             |

参考图在 `docs/references/`：Apple Newsroom 2025-06-09 的 Liquid Glass 主视觉、主屏幕、标签栏和锁屏海报，以及 iOS 26 主屏幕。

## 设计取舍

- 光学内核改编自 liqui，没有另写一套简化的噪声位移。许可说明在 `LICENSE`。
- 主按钮和破坏性按钮是实心系统色。HIG 用颜色表达含义；liqui 也把「带着一个值的控件」做成实心，避免染色透镜在不同壁纸上变成两种颜色。
- 卡片是标准材质，不是 Liquid Glass。
- 样式以组件类名写定尺寸和材质，令牌再映射进 Tailwind。这样发布的 CSS 不依赖消费者是否扫描到某个工具类。
