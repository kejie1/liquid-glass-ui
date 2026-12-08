# liquid-glass-ui

一套面向 React 的 **Liquid Glass** 组件库，视觉规范对齐 Apple 在 iOS 26 / macOS Tahoe 中的系统控件：胶囊按钮、浮动标签栏与工具栏、分段控件、警告框，以及会随底层内容弯曲的玻璃边缘。

材质不是一张磨砂卡片。每块玻璃分成两层：

- **中心**更不透明、带轻微模糊，保证标题和正文达到 WCAG AA。
- **边缘**在 Chromium 里使用 SVG `feDisplacementMap` 做透镜折射，把控件外侧的像素沿圆角法线拉进来。
- 所有表面都有随光变化的**顶部高光**、**渐变发丝描边**和柔和投影。指针移动时高光会跟着走；按下时控件以弹簧曲线缩小。`prefers-reduced-motion` 与 `prefers-reduced-transparency` 会关掉对应效果。

## 安装

```bash
npm install liquid-glass-ui
```

对等依赖：`react`、`react-dom`（18 或 19）。Radix、`class-variance-authority`、`clsx`、`tailwind-merge` 会作为依赖一并安装。

在应用入口引入编译好的样式（只需一次）：

```tsx
import 'liquid-glass-ui/styles.css'
import { Button, TabBar, TabBarItem } from 'liquid-glass-ui'

export function Example() {
  return <Button variant="prominent">继续</Button>
}
```

把 `.dark` 放在 `<html>` 上，这样通过 Portal 渲染的菜单、对话框和提示也会进入暗色材质。

```tsx
document.documentElement.classList.toggle('dark', isDark)
```

## 玻璃原语

所有控件都建立在 `GlassSurface`（别名 `Glass`）上。

```tsx
import { GlassSurface } from 'liquid-glass-ui'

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
| `className`   | `string`                                                | 经 `tailwind-merge` 合并，可覆盖间距和布局                                 |

组件内部使用 `forwardRef`。变体用 `class-variance-authority` 描述，类名用 `cn()`（`clsx` + `tailwind-merge`）合并。

Tailwind 工具类（写在组件源码里，会进入编译 CSS）：

- `glass-blur-sm` / `glass-blur-md` / `glass-blur-lg` 调整 `--lg-blur`
- `glass-saturate`、`glass-highlight` 调整饱和度与高光

## 浏览器支持与降级

| 能力                                                           | Chromium（Chrome、Edge、Arc）                                       | Safari / Firefox                                                                              |
| -------------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 背景模糊、饱和、自适应染色                                     | 支持                                                                | 支持                                                                                          |
| 发丝渐变描边、顶部高光、投影、胶囊形态                         | 支持                                                                | 支持                                                                                          |
| `backdrop-filter: url(#filter)` + `feDisplacementMap` 透镜折射 | 支持。滤镜挂在文档里的隐藏 SVG 上，位移图按控件实时的尺寸和圆角生成 | 不支持 `backdrop-filter` 的 `url()`。属性保持为普通 `blur()` + `saturate()`，折射层透明度为 0 |
| 指针高光与按压缩放                                             | 支持，并遵守 `prefers-reduced-motion`                               | 同样遵守，动画会被系统关掉                                                                    |

检测写在运行时：`CSS.supports('backdrop-filter', 'url("#lg")')` 为假时不会写入 `url()`，因此不会把整条 `backdrop-filter` 变成无效值而丢掉模糊。没有 Canvas（测试环境、部分旧 WebView）时同样退回模糊玻璃。

这是有意的取舍。WebKit 目前不能把 SVG 滤镜用作 `backdrop-filter`（见 WebKit bug 245510 / 297732），所以 Safari 上看到的是同一套形状、描边和高光，但没有边缘折射。

## 主题

令牌是 CSS 变量，亮色写在 `:root`，暗色写在 `.dark` 和 `[data-theme="dark"]`。

颜色、圆角、阴影、字体、字号和间距都可以覆盖：

```css
:root {
  --lg-blue-fill: #0066cc; /* 白字对比度约 5.6:1 */
  --lg-radius-card: 28px;
  --lg-tint-core: rgba(255, 255, 255, 0.76);
  --lg-tint-edge: rgba(255, 255, 255, 0.28);
}
```

已接入 Tailwind 的项目可以继续用自己的引擎：

Tailwind v4：

```css
@import 'tailwindcss';
@import 'liquid-glass-ui/tokens.css';
@import 'liquid-glass-ui/theme.css';
```

之后可以使用 `text-label`、`bg-accent`、`rounded-card`、`shadow-glass`、`p-lg`、`text-body` 等工具类，以及 `dark:` 变体。

Tailwind v3：

```js
// tailwind.config.js
import preset from 'liquid-glass-ui/preset'

export default {
  presets: [preset],
  content: ['./src/**/*.{ts,tsx}'],
}
```

预设只映射变量，不包含预编译的组件样式。组件外观仍来自 `liquid-glass-ui/styles.css`。发布的 CSS **不包含** Tailwind preflight，避免重置宿主页面。

对比度：实心主按钮使用 `#0066cc` 配白字；危险实心按钮使用 `#d70015`。玻璃中心的染色在纯黑底上仍能让 `#1c1c1e` 正文超过 4.5:1。暗色材质同理，保证浅色文字。次要说明文字使用 `#3a3a3c` / `#e5e5ea`，而不是系统里偏淡、经常不达标的 60% 标签色。

## 组件

| 组件                     | 系统里的对应物                                                                                                                                |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                 | `.glass` / `.glassProminent` 胶囊。变体：`glass`、`prominent`、`tinted`、`plain`、`destructive`。尺寸：`mini`、`sm`、`md`、`lg`、`xl`、`icon` |
| `Input`                  | 搜索栏式胶囊玻璃字段                                                                                                                          |
| `Textarea`               | 大圆角玻璃文本区                                                                                                                              |
| `Checkbox`               | 圆形选择控件，选中后变为强调色并弹出对勾                                                                                                      |
| `Switch`                 | 51×31 轨道，白色玻璃旋钮弹簧滑动                                                                                                              |
| `Select`                 | 胶囊弹出按钮 + 玻璃菜单                                                                                                                       |
| `Badge`                  | 小胶囊。`neutral`、`accent`、`success`、`warning`、`danger`                                                                                   |
| `Card`                   | 内容层上的小组件 / 分组表面（regular 材质）                                                                                                   |
| `Tabs`                   | 分段控件，选中项有弹簧滑块                                                                                                                    |
| `Dialog`                 | `appearance="alert"` 为系统警告框；`sheet` 为更大的玻璃面板                                                                                   |
| `Tooltip`                | macOS 帮助标签式小玻璃泡。需要 `TooltipProvider`                                                                                              |
| `Toolbar`                | 多个图标共享一块浮动玻璃，而不是玻璃叠玻璃                                                                                                    |
| `TabBar`                 | 浮在内容上方的标签栏，带图标、文字和滑动选中块                                                                                                |
| `GlassSurface` / `Glass` | 上面所有表面的原语                                                                                                                            |

交互控件支持键盘：按钮和工具栏按钮是原生 `button`，开关 / 复选框 / 分段 / 菜单 / 对话框由 Radix 提供焦点和方向键，标签栏额外支持左右方向键、Home 和 End。

## 新增一个组件

1. 建目录 `src/components/Name/`，包含 `Name.tsx`、`Name.stories.tsx`、`Name.test.tsx`、`index.ts`。
2. 用 `forwardRef` 暴露根节点。交互面优先用 `GlassSurface`，不要在玻璃里再套一层完整玻璃（工具栏和分段控件就是这样做的）。
3. 变体交给 `cva`，外部 `className` 交给 `cn()`。
4. 在 `src/index.ts` 导出组件和类型。
5. 故事放在彩色或照片背景上（Storybook 装饰器已经提供山谷、海岸、网格和色带，以及明暗切换）。
6. 为渲染和一次键盘或指针交互写 Vitest 测试。
7. 跑 `npm test`、`npm run lint`、`npm run build`。

## 脚本

| 命令                      | 作用                                                         |
| ------------------------- | ------------------------------------------------------------ |
| `npm run build`           | Vite library 模式产出 ESM、CJS、`dist/styles.css` 和 `.d.ts` |
| `npm test`                | Vitest + Testing Library                                     |
| `npm run lint`            | ESLint                                                       |
| `npm run format`          | Prettier                                                     |
| `npm run typecheck`       | `tsc --noEmit`                                               |
| `npm run storybook`       | 本地故事书，端口 6006                                        |
| `npm run build-storybook` | 静态故事书                                                   |

## 设计取舍

- 折射按控件的真实圆角生成位移图，而不是一张拉伸的通用噪声图。噪声扭曲看起来像水，不像系统玻璃。
- 主按钮和危险按钮的填充接近实色，只在顶部留一条高光。半透明蓝底上的白字无法同时满足 AA 和「任意壁纸」。
- 卡片使用 regular 玻璃。人机界面指南把 Liquid Glass 留给导航和控件；卡片被做成浮在照片上的小组件，而不是第二层导航玻璃。
- 样式以组件类名写定尺寸和材质，令牌再映射进 Tailwind。这样发布的 CSS 不依赖消费者是否扫描到某个工具类。
