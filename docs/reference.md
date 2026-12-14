# 参考

> 玻璃材质、降级、性能模式、无障碍、主题和全部组件的细节。上手请看 [README](../README.md) 和[文档站](https://kejie1.github.io/liquid-glass-ui/)。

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

Tailwind v4 工具类（在可选的 `theme.css` 里，见下文「设计令牌」）：

- `glass-blur-sm` / `glass-blur-md` / `glass-blur-lg` 调整 `--lg-blur`
- `glass-saturate`、`glass-highlight` 调整饱和度与高光

不用 `theme.css` 时直接设变量，例如 `style={{ '--lg-blur': '14px' }}`。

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

之后可以使用 `text-label`、`bg-accent`、`rounded-card`、`shadow-glass`、`text-body` 等工具类，`dark:` 变体也改为跟随 `.dark` 类（`ThemeProvider` 加在包裹元素上）。

`theme.css` 只加新名字，有三处会和项目已有的设置重叠，后声明的生效：

- `--color-accent`：shadcn/ui 也用它（菜单项、ghost 按钮的悬停底色），见「手动安装」页的 shadcn 说明；
- `--font-sans`：设为系统字体（`--lg-font`），项目自己在 `@theme` 里再写一次就会覆盖它；
- `dark:` 变体：改成跟随 `.dark` 类，和 shadcn 的写法等价。

间距没有别名：Tailwind 查找 `max-w-md`、`w-sm` 这类尺寸时先看 `--spacing-*` 再看 `--container-*`，加 `--spacing-md` 这样的名字会让项目里的 `max-w-md` 变成 12px。`--lg-space-*` 和 Tailwind 自己的刻度一致（`lg` = `p-4`），也可以写 `p-(--lg-space-lg)`。

不装 `theme.css` 时，想让自己写的 `dark:` 类跟随 `ThemeProvider`，在样式表里加 `@custom-variant dark (&:where(.dark, .dark *));`。

Tailwind v3：

```js
// tailwind.config.js
import preset from 'liquid-glass-elements/preset'

export default {
  presets: [preset],
  content: ['./src/**/*.{ts,tsx}'],
}
```

预设只映射变量，不包含预编译的组件样式。组件外观仍来自 `liquid-glass-elements/styles.css`。发布的 CSS **不包含** Tailwind 的 preflight、工具类和主题层，避免重置宿主页面或打乱它的层叠顺序。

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
