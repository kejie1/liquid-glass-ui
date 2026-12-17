# 参与贡献

> 开发、测试、发布和设计取舍。使用说明看 [README](README.md)。

```bash
git clone https://github.com/kejie1/liquid-glass-ui.git
cd liquid-glass-ui
npm ci
npm run storybook   # 文档站，本地 6006 端口
```

## 新增一个组件

1. 建目录 `src/components/Name/`，包含 `Name.tsx`、`Name.stories.tsx`、`Name.test.tsx`、`index.ts`。
2. 用 `forwardRef` 暴露根节点。交互面优先用 `GlassSurface`，不要在玻璃里再套一层完整玻璃（工具栏和分段控件就是这样做的）。
3. 变体交给 `cva`，外部 `className` 交给 `cn()`。
4. 在 `src/index.ts` 导出组件和类型。
5. 故事放在彩色或照片背景上（Storybook 装饰器已经提供山谷、海岸、网格、流光和色带，以及明暗切换）。
6. 为渲染和一次键盘或指针交互写 Vitest 测试。
7. 跑 `npm test`、`npm run lint`、`npm run build`。

## 脚本

| 命令                           | 作用                                                                                                                                                                                                                                                |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run build`                | Vite library 模式产出 ESM、CJS、`dist/styles.css` 和 `.d.ts`                                                                                                                                                                                        |
| `npm test`                     | Vitest + Testing Library                                                                                                                                                                                                                            |
| `npm run lint`                 | ESLint                                                                                                                                                                                                                                              |
| `npm run format`               | Prettier                                                                                                                                                                                                                                            |
| `npm run typecheck`            | `tsc --noEmit`                                                                                                                                                                                                                                      |
| `npm run storybook`            | 本地故事书，端口 6006                                                                                                                                                                                                                               |
| `npm run build-storybook`      | 静态故事书                                                                                                                                                                                                                                          |
| `npm run test:browsers`        | 构建故事书，Playwright 跨浏览器冒烟测试（Chromium、WebKit、Firefox）                                                                                                                                                                                |
| `npm run test:browsers:shots`  | 每个浏览器的亮/暗截图，写到 `browser-shots/`                                                                                                                                                                                                        |
| `npm run test:visual`          | 构建故事书，把 33 个故事的 94 张截图与 `e2e/__screenshots__` 逐像素比对（Chromium，仅 Linux）                                                                                                                                                       |
| `npm run test:visual:update`   | 同上，但重写基线截图（有意改了外观之后用）                                                                                                                                                                                                          |
| `npm run perf`                 | 手机尺寸性能测量（Chromium，CPU 降速），结果写到 `perf-results/`                                                                                                                                                                                    |
| `npm run a11y`                 | 构建故事书，用 axe 扫每个故事，按规则汇总违规                                                                                                                                                                                                       |
| `npm run manifest`             | 重新生成复制源码用的 `cli/manifest.json`（`manifest:check` 只检查）：组件的 TS 文件和依赖，以及唯一样式文件由哪些 CSS 拼成                                                                                                                          |
| `npm run test:copy`            | 新建 Vite 应用，用 CLI 复制组件、构建并在 Chromium 里检查，并断言复制出的 CSS 恰好一个文件（复制源码的端到端测试；`src/test/cli.test.ts` 在单元测试里覆盖 `--theme` 和旧布局迁移）                                                                  |
| `npm run registry`             | 生成 shadcn registry 到 `generated/site/r/`（不提交；`registry:check` 再用 shadcn 的 JSON Schema 校验，并和 CLI 写出的文件逐字节比较）                                                                                                              |
| `npm run llms`                 | 生成 `llms.txt` 和 `llms-full.txt` 到 `generated/site/`（`llms:check` 检查每个组件都在里面）                                                                                                                                                        |
| `npm run docs:props`           | 检查文档的中英文是否齐全：每个属性（`src/` 里声明的和来自 Radix 的）都要有英文和中文说明，组件简介、无障碍说明、故事说明、界面文字和每篇指南都要有两种语言（见下方「文档的中英文」）。`--todo` 列出缺的条目，`docs:check` 在有遗漏时失败（CI 会跑） |
| `npm run test:shadcn`          | 新建 shadcn 初始化的 Vite 应用，用 `shadcn add` 从本地 registry 装 Dialog、DatePicker、Select、Sheet，构建并在 Chromium 里检查（`-- --framework next` 是 Next.js）                                                                                  |
| `npm run test:next`            | 构建并运行 `examples/nextjs`（Next 16 App Router），在 Chromium 里检查水合警告和玻璃折射                                                                                                                                                            |
| `npm run test:next:copy`       | 全新 `create-next-app` + CLI `init`/`add`，同样的检查                                                                                                                                                                                               |
| `npm run size`                 | 包体积检查（先 `npm run build`）：对照 `size-budget.json` 的 gzip 预算，超出则失败                                                                                                                                                                  |
| `npm run styles:check`         | 检查发布的 `dist/styles.css` 只有 `lg-*`、`lq-*`、`liqui-*` 类、没有 Tailwind 的主题和工具类层（否则会盖掉使用方自己的 Tailwind 类），以及 `theme.css` 没有 `--spacing-*` 这类会改变 `max-w-md` 的键（先 `npm run build`；CI 会跑）                 |
| `node scripts/hero.mjs`        | 重拍 Storybook 介绍页的亮暗并排图片 `docs/assets/hero.webp`，见脚本开头的注释。                                                                                                                                                                     |
| `node scripts/hero-motion.mjs` | 重录 README 动图 `docs/assets/glass-motion.webp`（录 `Overview/Motion` 故事，要先构建故事书并起静态服务，另需 ffmpeg）                                                                                                                              |

运行 `node scripts/readme-covers.mjs` 重拍中英文 README 的浅色和深色封面。将 `SITE_URL` 设为已构建文档站的根地址，包含部署子路径。

## 文档的中英文

文档站（Storybook）有中文和英文两种语言，工具栏的「语言」（地球图标）和每个文档页右上角的「中文 | English」都能切换；第一次打开时按浏览器语言选，之后记在 `localStorage` 的 `lg-docs-locale` 里，链接里的 `globals=locale:en` 也能指定语言。每种语言下页面只有一种语言。

- **英文以源码为准**：组件属性的英文说明就是 `src/` 里的 JSDoc，故事的英文说明是故事导出上的 JSDoc，都必须写英文。
- **中文按组件分文件**：`i18n/props/zh/<组件目录>.json`，按导出和属性名对应（`{ "DialogContent": { "appearance": "…" } }`；`"*"` 对这个目录的所有导出都有效）。
- **Radix 和 HTML 属性**：`i18n/props/library.json` 是共用词典（`{ "en", "zh" }`），查找顺序是 `dom.<属性>`（HTML 属性）、`<接口>.<属性>`，再到 `<属性>`；某个组件要写得不一样，就在 `i18n/props/zh/<组件目录>.json`（英文是 `i18n/props/en/<组件目录>.json`）里按同样的格式覆盖。
- **其余文字**：组件简介在 `i18n/components.json`，无障碍说明在 `i18n/a11y.json`，故事说明的中文在 `i18n/stories/zh.json`，界面和侧栏文字在 `i18n/ui.json`。
- **指南**：`src/docs/*.mdx` 写中文，对应的英文在 `i18n/guides/en/` 里同名的文件，用 `<Localized en={...}>` 包起来。
- 属性表由 `scripts/props-docs.mjs` 生成到 `generated/props/`（不提交，`npm run storybook` 和构建前会自动生成）。
- 这些翻译只在文档站里用，不会进 npm 包；`i18n/` 也不在 Tailwind 扫描范围内。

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
2. 用官方 Playwright Docker 镜像（版本要和 `package.json` 里固定的 `@playwright/test` 一致，现在是 1.66.0）：

   ```bash
   docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.66.0-noble \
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
| Copy-paste CLI · fresh Vite app  | `npm run test:copy`                                                                                                                                                                              | 新建 Vite 应用，用 CLI 复制组件、构建并在 Chromium 里检查，并断言复制出的 CSS 恰好一个文件（复制源码的端到端测试；`src/test/cli.test.ts` 在单元测试里覆盖 `--theme` 和旧布局迁移） |
| Next.js · example and copy-paste | `examples/nextjs` 的生产构建和 dev 服务器，全新 `create-next-app` 的复制源码，shadcn 初始化的 Next.js 应用，三个时区下检查水合警告                                                               |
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
   README 顶部的体积徽章是手写的数字：`npm run size` 的结果变了就一起更新。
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
- 样式以组件类名写定尺寸和材质，令牌再映射进 Tailwind。这样发布的 CSS 不依赖消费者是否扫描到某个工具类。复制源码的安装把 `src/styles` 里的这些 CSS（顺序见 `cli/manifest.json` 的 `styles.sources`，引擎自己的 `vendor/liqui/glass.css` 在最后）拼成一个 `styles/liquid-glass.css`；不要给组件目录加别的 CSS 文件，也不要在组件的 `.tsx` 里导入 CSS（只有引擎的 `LiquiGlass.tsx` 例外，复制时会去掉那行导入）。
