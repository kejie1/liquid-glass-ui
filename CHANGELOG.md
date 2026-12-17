# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

**Version scheme.** While the version is `0.x`, the API is still settling: a minor bump
(`0.1.0` → `0.2.0`) may contain breaking changes, a patch bump (`0.1.0` → `0.1.1`) never does.
From `1.0.0` on, breaking changes only come with a major bump.

## [Unreleased]

## [0.7.1] - 2026-12-17

Documentation only: the package code is unchanged from 0.7.0.

### Changed

- **The docs landing page opens on a studio**: a live Slider and Toolbar (brightness, contrast,
  saturation, warmth) over flowing curved glass, with the code that builds it next to it.
- **README covers**: the README now shows the new landing page in light and dark (following the
  reader's colour scheme), in English and Chinese.

## [0.7.0] - 2026-12-16

Everything that floats now uses one z-index scale (`--lg-z-scrim` to `--lg-z-tooltip`, 1300 to
1600, overridable on `:root`), so a toast is above dialogs and app headers and stays clickable over
a modal, and menus, selects and popovers opened inside a dialog are always above it.

### Added

- **A z-index scale for everything that floats**: `--lg-z-scrim` (1300), `--lg-z-modal` (1310),
  `--lg-z-popover` (1400), `--lg-z-toast` (1500) and `--lg-z-tooltip` (1600), defined on `:root`.
  Override them there to fit your app's own layers (portalled overlays render under `<body>`, so a
  value set on a wrapper inside your app does not reach them). See "Layering" in the theme guide.

### Changed

- **Overlay `z-index` values**: Dialog, Sheet, ActionSheet and their scrim, Popover, DatePicker,
  TimePicker, the menus, Select, Combobox, MultiSelect, PreviewCard, Toast and Tooltip used the
  literals 40 to 70. They now take their tier from the scale above (1300 to 1600), so they sit
  above sticky headers and other app chrome with a z-index of up to 1000. A menu, select or
  popover opened inside a dialog is always above it. If you override an overlay's `z-index` in your
  own CSS, set the matching variable instead.
- **Toast viewport**: `<Toaster />` and `<ToastViewport />` now render the viewport under
  `<body>` (inside the ThemeProvider's overlay host when there is one) instead of where they are
  mounted, like every other overlay; the Toast markup and API are unchanged. The viewport is
  rendered after hydration, so it is not in server-rendered HTML.

### Fixed

- **Toast under a dialog or an app header**: a toast raised while a Dialog, Sheet or ActionSheet
  was open could end up under its scrim (blurred, and unclickable) when `<Toaster />` was mounted
  inside an element with its own stacking context (a `z-index`, `transform`, `isolation`...), and
  under any app header with a `z-index` of 71 or more. It is now above them, and its Undo and
  close buttons work over a modal dialog (a modal turns the page's pointer events off; the toast
  viewport turns them back on) without dismissing the dialog under it.

## [0.6.0] - 2026-12-15

Floating panels (Toast, pickers, popovers, menus, dialogs, sheets) get the frost of a Card; menu
checkbox items gain `defaultChecked`; an alert Dialog no longer closes on a click outside. Also
fixes examples whose controls did nothing.

### Added

- **Menu checkbox items: `defaultChecked`**: `DropdownMenuCheckboxItem`, `ContextMenuCheckboxItem`
  and `MenubarCheckboxItem` can now be uncontrolled: `defaultChecked` (with an optional
  `onCheckedChange`) sets the starting state, the item toggles itself, and the menu remembers the
  state across closing and reopening (keyed by the item's text, or `textValue`). Controlled
  `checked` + `onCheckedChange` works as before.

### Changed

- **Dialog (`appearance="alert"`)**: a click or tap outside no longer closes an alert, as on iOS
  and macOS: it waits for one of its actions. `Esc` still closes it (it acts as Cancel). A sheet
  dialog (`appearance="sheet"`) still closes on a click outside. Your own `onPointerDownOutside`
  and `onInteractOutside` handlers still run.

### Fixed

- **Floating panels (Toast, TimePicker and DatePicker popups, Popover, PreviewCard, DropdownMenu,
  ContextMenu, Menubar, Select, MultiSelect, Combobox, NavigationMenu, Dialog, Sheet, Drawer,
  ActionSheet)**: the glass behind panel text now has the material of a Card (`.lg-standard`):
  28px of blur, saturation 1.5 and a tint as dense as the Card's, in light and dark themes. In 0.5.3
  these panels had the light frost of a 44px control (12px, or 6px for menus and selects), so dark
  or busy backdrops showed through as coloured blobs; over a busy backdrop they are now as calm as
  a Card. Menus and selects use the `thick` material, and the ActionSheet shares the panel tint
  instead of its own lighter one. No API change.

### Documentation

- **Dialog (`appearance="sheet"`) example**: Cancel and Save now close the dialog. The example put
  plain `Button`s in `DialogFooter`, which do nothing on their own; they are now wrapped in
  `<DialogClose asChild>`. If you copied that example, wrap your footer buttons the same way (or
  use `DialogAction`). The component itself was not affected.
- **Menubar example**: the View menu's Sidebar and Ruler checkboxes now toggle. They had
  `checked` without `onCheckedChange` (Radix menu checkbox items have no uncontrolled mode), so
  they never changed; they now use the new `defaultChecked`.
- **List example (Settings)**: tapping Light or Dark now moves the check. The rows had empty
  click handlers and a check fixed on Automatic; the choice now lives in state and each row
  reports it with `aria-pressed`.
- **Toolbar example**: Bold and Italic are real toggles (`aria-pressed` follows a state). The
  example had `aria-pressed="true"` hard-coded on Share, a toggle that could not be turned off.

## [0.5.3] - 2026-12-15

Fixes the Button highlight and the missing blur on `.lg-standard` surfaces (Card, Accordion, List,
grouped Table, Empty card), and adds per-stack install docs. No API change.

### Fixed

- **Button**: the highlight on `prominent` and `destructive` buttons now fades out along an eased
  curve instead of a straight line that stopped abruptly, which left a visible edge about a third
  of the way down the button. Same colours, no API or class change.
- **Card, Accordion, List, grouped Table, Empty (`variant="card"`)**: the frosted blur behind
  `.lg-standard` is back in Chromium and Firefox. The built CSS kept only
  `-webkit-backdrop-filter` (the minifier keeps the last of the pair, and the standard property
  came first), which those browsers ignore. The prefixed property now comes first, and
  `styles:check` plus a unit test fail on the old order.

### Documentation

- **Installation** covers each stack: React (Vite) with and without Tailwind v4, Next.js (App
  Router and Pages Router, including `ThemeScript` in `_document`), and Vue (the components are
  React-only; the CSS-only button and card classes work on plain elements). New sections on theme
  and dark mode, TypeScript, react-hook-form, server rendering, import paths and browser support.
- Component pages: the usage snippet shows its import line, and stateful components (Switch,
  Checkbox, Toggle, Slider, Select, RadioGroup, Tabs, ToggleGroup, Accordion, Dialog, Input) have
  a controlled example.
- The Next.js guide no longer says Tailwind v4 needs `@tailwindcss/postcss`: current
  `create-next-app` wires it through `@tailwindcss/turbopack`.

## [0.5.2] - 2026-12-14

No change to the components, their API or the CSS: this release ships the new README and
package description to npm.

### Changed

- **Positioning in the docs.** The README, the docs site, the Storybook guides, `llms.txt` and the
  package description now say what the library is: built on Radix UI primitives, and compatible
  with the shadcn CLI and registry (one way to install, not its base). No code, CSS, registry URL
  or install layout changed.
- **A simpler docs site.** Each component page opens with one sentence on what it does and its
  simplest example, then the other examples; installing is one `npm install` and import, with
  the bundled CLI, the shadcn CLI and the manual copy folded under "Other install methods"; the
  API reference and the (folded) accessibility notes close the page. Getting Started is three
  pages: Introduction, Installation (now with the Next.js guide as a section) and Theme;
  Accessibility and Browser support moved to a Reference group after the components.
  `/docs/nextjs/` redirects to `/docs/installation/#nextjs`.
- **README rewrite.** It leads with "built on Radix UI, compatible with the shadcn CLI and
  registry", recommends the npm package, and lists the bundled CLI before the shadcn CLI ("if your
  project already uses shadcn").

### Fixed

- **Docs site.** Page, search and social descriptions are plain text (no raw Markdown); the
  DatePicker examples use dates relative to today, so the preview and the copied code match (the
  browser tests pin the clock, so the visual baselines are unchanged); the accent board in the
  Theme guide wraps instead of being cut off; Storybook links back to the docs site from its
  toolbar and its logo.

## [0.5.1] - 2026-12-14

### Fixed

- **Switch and range slider knobs.** The `Switch` knob was a clear glass lens even at rest, so
  the green track showed through it (a green knob on green, a grey hole when off) and it never
  grew when pressed. It is now a white knob that stretches into a clear lens while held, like the
  slider's knob, and the switch no longer needs `GlassSurface`. Pressing one knob of a range
  `Slider` swelled both into lenses; only the knob being dragged does now. Both looks were there
  since 0.1.0 (0.5.0 has them too). `styles:check` and two browser tests guard them.
- **The npm package's `styles.css` no longer breaks the host app's Tailwind.** It used to carry a
  Tailwind theme layer and about 40 stray utilities (`.hidden`, `.flex`, `.container`, `.table`,
  `.collapse`, `.bg-accent`...) picked up from the docs. Imported after the app's Tailwind, those
  beat the app's responsive variants (`hidden md:flex` stayed hidden); imported before it, as the
  docs recommend, its early `@layer utilities` put the app's `base` layer (preflight) after its
  utilities, so `p-6`, `border` or `text-2xl` stopped applying. `styles.css` now holds only the
  library's own `lg-*` / `lq-*` / `liqui-*` rules (identical to before, colour-mix fallbacks
  included), 131,456 → 122,562 bytes. The `glass-blur-*`, `glass-saturate` and `glass-highlight`
  utilities, which were only in it by accident, are in the optional `theme.css`, as documented.
  `npm run styles:check` (in CI) keeps it that way.
- **`theme.css` no longer shrinks `max-w-md` boxes.** Its `--spacing-2xs` … `--spacing-3xl`
  aliases made Tailwind read `max-w-sm`, `max-w-md`, `w-lg` and the like from them (`max-w-md`
  became 12px). They are gone (the `--lg-space-*` steps equal Tailwind's own scale: `p-4` is
  `--lg-space-lg`).
- **`init` without `--theme`** (Tailwind v4) now says how to make the app's own `dark:` classes
  follow `ThemeProvider` (`@custom-variant dark (&:where(.dark, .dark *));`); without it they
  follow the system setting. The docs say so too, and spell out how `theme.css` and shadcn's
  `--color-accent` interact.

### Documentation

- **New docs site at https://kejie1.github.io/liquid-glass-ui/**, in the style of shadcn/ui, in
  English and Chinese, light and dark. Every component has its own page with a live
  **Preview / Code** example, copy-ready code that compiles on its own, install tabs (shadcn
  registry, the CLI, npm, manual copy with each file collapsed), usage, all examples, a props
  table and accessibility notes. Search, and guides for themes and glass modes, Next.js,
  accessibility and browser support. Components are sorted A–Z; props are listed A–Z, own
  props first, then `aria-*` and `data-*`. Dialogs, sheets, menus and toasts open inside their
  example.
- **Link changes.** Storybook moved to https://kejie1.github.io/liquid-glass-ui/storybook/, and
  old `/?path=…` links redirect there. The shadcn registry (`/r/<name>.json`,
  `/r/registry.json`), `llms.txt` and `llms-full.txt` keep their URLs. The registry items'
  `meta.docs`, `llms.txt` and the README now link to the new pages
  (`/en/docs/components/<name>/`).

### Development

- Dev dependencies: Storybook 11.0.4, `@playwright/test` 1.66.0 (pinned; the visual baselines
  still match), `eslint-config-prettier` 10.2.0, `@microsoft/api-extractor` 7.61.0,
  `@testing-library/user-event` 14.6.15, `@types/node` 26.6.12, jsdom 31.1.0 and Vite 8.4.2. jsdom
  31.1 answers media queries for a 1024px window, so the test setup now always stubs
  `matchMedia`. ESLint 10 and TypeScript 7 stay held back in `.github/dependabot.yml`, which now
  says why.

## [0.5.0] - 2026-12-11

### Breaking and behaviour changes

0.5 is a minor bump of a `0.x` version, so it may break. The npm package's API, `styles.css` and
size budgets are unchanged; the breaking changes are all in the copy-paste CLI
(`npx liquid-glass-elements init` / `add`):

- **Copied installs have one stylesheet.** `init` writes a single `styles/liquid-glass.css` (the
  library's CSS without Tailwind: tokens, the glass engine, every component, accessibility and
  performance modes, in cascade order; the engine's own stylesheet last, as in `styles.css`) and
  `add` copies TypeScript only, so component folders hold just `.ts` / `.tsx`. The per-component
  CSS parts of 0.4 (`styles/parts/`, `styles/tokens.css`, `styles/vibrancy.css`,
  `styles/a11y.css`, `vendor/liqui/glass.css` and the managed import list) are gone, and the
  copied engine no longer imports a stylesheet. The components use `lg-*` classes, not Tailwind
  utilities, so nothing needs an `@source` line.
- **`theme.css` is opt-in.** The Tailwind v4 colour, radius and shadow aliases are no longer
  copied and imported by default: run `init --theme` to add `styles/theme.css` (shadcn: the
  `liquid-glass-theme` item). Projects that already import it keep working.
- **Upgrading a 0.4 copy.** Run `npx liquid-glass-elements@0.5.0 init` once: it replaces the old
  `liquid-glass.css` (rules you added after its end marker are kept), removes the engine's
  stylesheet import and lists the files that are no longer imported, offering to delete them
  (nothing is deleted without a yes). Until then **`add` refuses** to run on the old layout and
  says to run `init`, so it cannot leave a component without its CSS. `--ref` with a release
  before 0.5 asks you to use that release's CLI.

### Added

- **shadcn registry** on the docs site: `npx shadcn@latest add https://kejie1.github.io/liquid-glass-ui/r/dialog.json`
  (or `@liquid-glass/dialog` with a `components.json` `registries` entry). One item per component
  plus the base item `liquid-glass` (engine, theme, helpers and the one stylesheet) and the
  optional `liquid-glass-theme`, generated from the same `cli/manifest.json` closure as the CLI and
  writing the same files; validated against shadcn's JSON Schemas and compared byte for byte with
  the CLI in CI, and smoke tested in fresh shadcn-initialised Vite and Next.js apps. Served from
  the docs site, not part of the npm package.
- **`llms.txt` and `llms-full.txt`** on the docs site: an overview, the install routes and every
  component with its imports, props and an example, generated from the source.
- Docs: each component page's copy block has "命令行" (shadcn and CLI commands) and "手动" tabs;
  the latter lists the component's TypeScript files with per-file and copy-all buttons, and the
  one-time stylesheet with copy and download buttons. The guide explains why the styles are CSS
  rather than Tailwind classes.

### Changed

- Added the missing docs descriptions of Card, GlassSurface, Tooltip, Autocomplete and ActionSheet.
- The npm tarball no longer contains `src/styles/parts/` (about 685 kB, was 702 kB).

### Removed

- The single-file versions (`<Name>.tsx` + `<Name>.css` per component) that were briefly on the
  docs site; they were never in an npm release.

### Fixed

- README: the browser table gives Safari 16.4+ and Firefox 121+.

## [0.4.0] - 2026-12-11

### Added

- **`timeZone` for `DatePicker` and `Calendar`** (IANA name, e.g. `"Asia/Shanghai"`). Today,
  `min` / `max` / `today`, the value, the text on the trigger, the time wheels and the form value
  are all read on that zone's clock, so the same instant renders the same on the server and in any
  browser zone. With it a `Date` is an exact instant and `onValueChange` returns one: the picked
  day at the time on the wheels (the start of the day without `withTime`) in that zone. Strings
  without an offset are wall-clock time in the zone, strings with one (`…Z`, `…+08:00`) are
  instants. Daylight saving: a time the clocks skip moves forward by the gap (02:30 → 03:30), a
  time that happens twice is the first. Omit `timeZone` and nothing changes.
- `DatePicker`'s `onValueChange` gets a second argument `{ timeZone, value, iso }` with the choice
  as strings (`2026-12-18T09:30`, and `2026-12-18T09:30:00+08:00` with the zone's offset).
  Existing one-argument callbacks are unaffected.
- `toDate(value, timeZone?)` reads strings in a zone and accepts strings with an offset;
  `formatZonedISO(date, timeZone?)` and `isValidTimeZone(name)` are exported.
- `npm run test:tz` runs the date and time picker tests under eight process time zones.

### Documentation

- Every component docs page now has a short description, live Controls where the primary story is
  driven by its args, a props table (descriptions for own props are JSDoc in the source, so they
  also show in editor hovers), accessibility notes, the `npx liquid-glass-elements@latest add`
  command and the npm import snippet. Parts such as `DialogContent` get their own tab in the
  props table.
- New README: hero image, badges, quick start, the Next.js note and links to every guide. The
  long reference sections moved to `docs/reference.md` and the contributor sections to
  `CONTRIBUTING.md`.
- The docs landing page has the hero image, a short motion clip and a gallery that links to every
  component page.
- `package.json`: a clearer `description` and more `keywords`.
- `scripts/hero.mjs` and `scripts/hero-motion.mjs` regenerate the images in `docs/assets/`.

### Changed

- Chinese JSDoc on the own props of most components. No behaviour change; the bundle sizes are
  unchanged.

## [0.3.0] - 2026-12-11

### Breaking and behaviour changes

0.3 is a minor bump of a `0.x` version, so it may break; these three changes can affect an
upgrade:

- **React 18.0 and 18.1 are no longer supported.** `peerDependencies` is now
  `react` / `react-dom` `^18.2.0 || ^19.0.0` (was `^18.0.0 || ^19.0.0`), the versions CI tests.
  npm refuses to install 0.3 next to React 18.0 or 18.1 without `--legacy-peer-deps`.
  _Migration:_ upgrade React to 18.2 or later (or 19).
- **Conflicting Tailwind utilities within one component `className` are no longer
  de-duplicated.** The components join classes with clsx instead of tailwind-merge, so two
  utilities that set the same property in one `className` (two paddings, say) both stay and the
  CSS decides, as on any element. Classes you pass still come after the component's own, and a
  single override works as before. _Migration:_ pass only the class you want, or wrap the value in
  the exported `cn()`, which still uses tailwind-merge: `className={cn(a, b)}`.
- **Copy-paste CLI: new CSS entry format.** `styles/liquid-glass.css` is now a managed import
  block (between `liquid-glass-elements:start` / `:end` comments) of the base styles and the
  per-component files in `styles/parts/`, instead of imports of the whole stylesheets.
  _Migration:_ run `npx liquid-glass-elements@0.3 init`, then `add` with the components you
  use (or `add --all`). An entry written by 0.2's CLI (imports only) is replaced automatically;
  your component files are kept unless you pass `--overwrite`. If you added rules of your own to
  `liquid-glass.css`, the CLI leaves it alone and prints the block: move your rules to another
  file and paste the block in. The app's single import of `liquid-glass.css` does not change, and
  the old whole stylesheets (`styles/components.css` etc.) are no longer imported, so they can be
  deleted. The npm package's `styles.css` is unchanged.

### Added

- **Per-component CSS for copy-paste.** `init` copies the base styles (tokens, the glass engine,
  theme and accent, vibrancy, accessibility and performance-mode rules); `add` copies only the CSS
  of the components it adds and their dependencies, as files in `styles/parts/`, and rewrites the
  import block of `styles/liquid-glass.css`, so the one import the app already has keeps working.
  The parts are generated by `npm run manifest` (`scripts/css-parts.mjs`) from the unchanged
  stylesheets: each rule goes with the components whose source renders its classes, rules used
  by several components go to a shared part, and the import order follows the cascade wherever
  two parts' rules may override each other, so a copied component looks exactly as in the
  package. `cli/manifest.json` gains `styles` (the entry and the order) and `css/*` items for
  shared parts. The package's `styles.css` is unchanged. An entry written by 0.2's CLI (imports
  only) is replaced; one with rules of its own is left alone with a note.
- **Compatibility matrix in CI**: unit tests and the typecheck on React 18.2.0 and 18.3.1, and the
  example's pages on Next.js 14.2 (React 18.3) and 15.5 (React 19) with the packed tarball
  (`node scripts/next-smoke.mjs compat --next 14|15`), next to React 19 / Next 16. README and the
  Next.js guide list the supported versions.
- Tests that a caller's `className` and `style` land on the component's own element, after its
  classes, for Button, Badge, Card, Input, GlassSurface, Table and Dialog.

### Changed

- **Smaller bundles.** The components join their class names with an internal `cx()` (clsx and
  de-duplication) instead of `cn()`: their classes are `lg-*` classes styled by the library's CSS,
  never Tailwind utilities, so tailwind-merge had nothing to resolve. `{ Button }` alone goes from
  19.6 to 10.9 kB gzip and `{ ThemeProvider, Button, Dialog }` from 36.1 to 27.5 kB. The exported
  `cn()` still uses tailwind-merge. One behaviour difference: two conflicting Tailwind utilities
  inside one `className` (two paddings, say) are no longer reduced to the last one; the CSS decides,
  as on any element. Wrap them in `cn()` to keep the old result.
- `peerDependencies`: React `^18.2.0 || ^19.0.0` (was `^18.0.0 || ^19.0.0`), the versions CI tests.
- Size budgets lowered to about 12% above the new sizes.

### Fixed

- `mergeRefs` type-checks with React 18's types (`RefObject.current` is read-only there).

## [0.2.1] - 2026-12-10

The first version published by GitHub Actions (npm Trusted Publishing, with provenance). No
changes to the components.

### Changed

- README and the docs site's introduction: the package is on npm now; install commands for npm,
  pnpm, yarn and bun, and how to check provenance (`npm audit signatures`).
- The "Update visual baselines" workflow no longer runs when a release tag is pushed.

## [0.2.0] - 2026-12-10

The first release on npm, as **`liquid-glass-elements`** (the GitHub repository stays
`kejie1/liquid-glass-ui`). Since 0.1.0:

- **Performance mode** (`glass="auto | full | lite | off"`) and a faster glass engine for phones.
- **Accessibility**: reduced transparency, increased contrast, reduced motion and forced colours
  honoured from the OS or an attribute, AA contrast, axe over every story, ARIA fixes.
- **Tests and CI**: Vitest, cross-browser Playwright smoke tests (Chromium, WebKit, Firefox),
  pixel-compared visual regression baselines, GitHub Actions for all of it.
- **New components**: DatePicker / Calendar (with time and month / year wheels), TimePicker,
  Table (sorting, selection), Pagination, Drawer, Breadcrumb, Empty, Skeleton; drag to dismiss
  for Sheet and Drawer.
- **Docs site** on GitHub Pages: <https://kejie1.github.io/liquid-glass-ui/>.
- **Copy-paste distribution**: `npx liquid-glass-elements@latest add button` copies the source.
- **Next.js App Router** support (`"use client"` per module, `liquid-glass-elements/utils` for
  Server Components, SSR-safe theming with `<ThemeScript />`, an example app).
- **Polish** across popovers, inputs and pickers, and a **bundle-size budget** checked in CI.

The details follow.

### Added

- **npm release setup.** `package.json` has `repository`, `homepage`, `bugs`, keywords and
  `publishConfig.access: public`. `.github/workflows/release.yml` publishes on a `v*` tag with
  npm Trusted Publishing (OIDC, `--provenance`), after typecheck, lint, tests, build and the size
  check, and creates a GitHub Release from this file's section for the version. README section
  "版本与发布" covers the release steps and the trusted-publisher setup on npmjs.com.
  `.gitattributes` forces LF line endings (also in Windows checkouts), and `prepublishOnly` first
  runs `scripts/check-eol.mjs`, which fails if a published text file has CRLF.
- **Bundle-size budget.** `npm run size` (`scripts/size.mjs`) bundles the main entry, `liquid-glass-elements/utils`, a tree-shaken `{ Button }`, a small app shell and measures `styles.css`, minified, gzip and brotli, against `size-budget.json` (about 12% headroom). The new CI job "Bundle size" writes the table to the job summary, warns within 5% of a budget and fails over it.
- **Dependabot** for npm (root and `examples/nextjs`) and GitHub Actions, weekly, grouped (Storybook, Playwright, Radix, minor/patch dev and prod) with open-PR limits.
- **No theme flash.** `<ThemeScript />` (and `getThemeScript(options)`, the same script as a
  string for Vite or plain HTML, from `liquid-glass-elements/utils`) is a small inline blocking script
  for `<head>`, in the style of next-themes and without cookies: before the first paint it sets
  `data-theme`, the `dark` class and `color-scheme`, `data-glass` (`auto` resolved like
  `detectGlassMode()`) and `data-contrast="more"` on `<html>`. Options: `theme`, `glass`,
  `storageKey` (remember the user's choice in localStorage) and `nonce`. `ThemeProvider` renders
  none of those attributes on the server while they are unknown and adopts the ones on `<html>`
  when it hydrates (no mismatch; put `suppressHydrationWarning` on `<html>`), keeps `<html>` in
  step afterwards, and takes the same `storageKey`; `useTheme()` now also returns `setting` and
  `setTheme()` (stored, synced across tabs). `examples/nextjs` uses it, and `npm run test:next`
  checks with a dark system colour scheme and JavaScript disabled that the first paint is dark,
  and that a stored choice survives a reload.
- **TimePicker**: iOS time wheels (hour, minute and, for 12-hour locales, the day period; zh / ja /
  ko put the period first) as a field, a compact button (`variant="compact"`) or inline. The value
  is an `HH:mm` string; `locale`, `hourCycle` (12 / 24, default from the locale), `minuteStep`,
  `placeholderTime`, `name`, `Field` integration. Each wheel is a `spinbutton` (arrows, Page Up /
  Down, Home / End) that scrolls with snap and takes taps on its neighbours. `TimeWheels` and the
  generic `Wheel` are exported, plus `parseTime`, `toISOTime`, `formatTime` and `hourCycleFor`.
- **DatePicker `withTime`**: a time row under the calendar; the value carries the time
  (`'YYYY-MM-DDTHH:mm'` strings in, `Date` out, the same format submitted by `name`), with
  `minuteStep`, `hourCycle` and `defaultTime`. Picking a day keeps the time; `closeOnSelect`
  defaults to false with a time. New helpers `toISODateTime` and `parseISODateTime` (time-zone
  safe, server-safe).
- **Month and year picker**: the calendar title is a button; it swaps the grid for month and year
  wheels (keyboard as above; Enter returns to the days, Escape returns without closing the
  popover). `Calendar defaultView="months"` opens on them. Years run from `min` to `max`, else
  1900–2100.
- **Drag to dismiss for Sheet and Drawer** (bottom, left and right): pointer, touch and pen; the
  panel follows the finger and the overlay fades with it; it dismisses past 28% of its size or on
  a flick (velocity, only when the last sample is fresh) by finishing the throw, and springs back
  otherwise, with rubber-band resistance the wrong way. Presses on controls are left alone, and in
  scrolled content only a pull from the top drags. Reduced motion skips the throw and spring.
  `draggable={false}` turns it off; `dismissible={false}` also ignores Escape and outside clicks.
  Escape, the overlay and the focus trap are unchanged.
- **Table selection**: `selectable`, `selectedKeys` / `defaultSelectedKeys` /
  `onSelectionChange` and a row `value`. A checkbox column is added: a select-all header
  (checked, mixed, clear), Shift-click or Shift+Space for a range from the last toggled row (in
  on-screen order, so sorting is respected), Space to toggle; keys not on screen are kept.
  `selectLabel` and `selectAllLabel` name the checkboxes; footer rows get a spacer cell and
  `TableEmpty` spans the extra column. Pure helpers `nextSelection`, `toggleAllSelection` and
  `selectAllState`. Tables without `selectable` render as before.

- **Next.js App Router support.** Every module that uses hooks, context, refs or event handlers
  now starts with `"use client"` (about 55 source files, kept in the copied source and in the CLI
  manifest; a unit test and `scripts/use-client.mjs --check` fail on a missing or superfluous
  directive). The library build uses `preserveModules`, so `dist/` keeps one file per module and
  the directive survives per file (a single banner would have made the pure helpers client
  modules too, and `dist/index.js` is a directive-less barrel) with tree-shaking intact. The
  pure helpers live in modules without the directive and a new server-safe entry,
  `liquid-glass-elements/utils`, exports them (`cn`, `buttonVariants`, `badgeVariants`, accent and
  glass-mode helpers, `sortRows`, `paginationRange`, `initialsOf`, `calendarLabels`, the date
  helpers); the old paths still re-export them. `useLayoutEffect` is an isomorphic effect, so
  React 18 does not warn on the server; the glass-mode context moved into its own client module.
  `examples/nextjs` (Next 16, React 19, Tailwind v4; Server Component layout and page importing
  Button, Dialog, Select, DatePicker, Tabs and Table) is built with `next build` and run with
  `next start` and `next dev` by `npm run test:next`, and a fresh `create-next-app` with the
  copied source by `npm run test:next:copy`; both check Chromium in three time zones for console
  errors, hydration warnings and refracting glass, and both are a CI job. New docs page
  "在 Next.js 中使用" (App Router, Pages Router, ThemeProvider placement, Tailwind v3 / v4, copy
  mode, gotchas), README section.
- `DatePicker` and `Calendar` accept `'YYYY-MM-DD'` strings (new `DateInput` and
  `DateRangeInput` types) for `value`, `defaultValue`, `min`, `max` and `today`, so a day can
  cross from a Server Component without shifting with the time zone. A calendar rendered on the
  server draws no "today" highlight until it hydrates (and an empty frame when nothing says which
  month to show), so server and client markup always match; pass `today` to render it on the
  server.
- The CLI picks `components/liquid-glass` as the default directory in an `app/` project without
  `src/` (Next.js) and finds `app/globals.css` for the style imports.

- **Copy-paste distribution.** Components can be copied into a project as source instead of
  installed, shadcn-style but in our own format (not a shadcn registry). `cli/manifest.json`,
  generated from the source imports by `scripts/build-manifest.mjs` (run by `npm run build`,
  checked in CI), lists every component's files, the components, helpers and core it needs, and
  its npm dependencies with the ranges from package.json. The core (glass engine, GlassSurface,
  `cn`, ThemeProvider and accents, tokens and all CSS, the Tailwind v3 preset) is copied once.
  A dependency-free CLI runs straight from GitHub: `npx github:kejie1/liquid-glass-ui init`
  (`--dir`, `--alias`, `--tailwind`, `--css`; writes `liquid-glass.json`), `add <names...>`
  (resolves dependencies recursively, rewrites imports to relative paths or the alias, skips
  existing files unless `--overwrite`, prints or runs with `--install` the npm / pnpm / yarn /
  bun install command) and `list`; `--ref` copies from GitHub at a tag or branch. Every component
  docs page has a generated "源码 / 复制代码" block (the full source in tabs with copy buttons,
  what else to copy, the npm and CLI commands), and a new guide "手动安装（复制代码）" covers the
  manual route. `npm run test:copy` (also a CI job) scaffolds a fresh Vite + React + TS +
  Tailwind v4 app, copies Button, Dialog, Select and DatePicker with the CLI, builds it and checks
  the glass refracts in Chromium. The framework-free stylesheet is now its own file,
  `src/styles/liquid-glass.css` (the package's `styles.css` output is unchanged).

- **Docs site.** The Storybook is now a published docs site at
  <https://kejie1.github.io/liquid-glass-ui/>, deployed to GitHub Pages by
  `.github/workflows/pages.yml` on every push to `main` (official `configure-pages`,
  `upload-pages-artifact` and `deploy-pages` actions; the build uses relative URLs, so it works
  under `/liquid-glass-ui/`). It has a Chinese "开始使用" section (introduction and install,
  styles and `ThemeProvider`, accent colours and glass modes, accessibility settings, browser
  support table), autodocs pages for every component with prop descriptions, a sidebar ordered
  by group, and the library's logo, favicon and page title. The toolbars for light / dark,
  accent, glass mode, contrast and motion apply to the docs pages too.

- **New components.** `DatePicker` and `Calendar` (the iOS inline calendar in a glass popover,
  single date or range, the `compact` trigger, `Intl` formatting with zh-CN and en locales and
  locale week starts, min/max/disabled days, the WAI-ARIA date-grid keyboard, Field wiring and
  ISO form values); `Table` (grouped and plain, sortable headers with `aria-sort`, selected
  rows, sticky header in a focusable scroll region, empty row, `sortRows`); `Pagination` (glass
  capsule, ellipsis ranges, compact form, `paginationRange`); `Drawer` (the left/right form of
  Sheet, with a width); `Breadcrumb` (plain and glass, `asChild` links, ellipsis); `Empty` and
  `EmptySearch` (ContentUnavailableView); `Skeleton` and `SkeletonText` (shimmer that stops
  with Reduce Motion). Stories, unit tests, axe, keyboard and visual baselines for each; README
  docs.
- **Visual regression tests.** `npm run test:visual` (and `test:visual:update`) pixel-compares 94
  Storybook screenshots on Chromium against baselines committed in `e2e/__screenshots__`: 33 main
  stories in light and dark, six stories in the `lite` and `off` glass modes, three accents,
  the photo wallpaper and Increased Contrast. Deterministic by construction (bundled test font,
  animations off, waits for fonts, wallpaper and the glass engine; no retries). Baselines are
  Linux baselines; the README explains how to regenerate them on Linux, in the Playwright Docker
  image, or with the new `Update visual baselines` workflow.
- **Continuous integration** (`.github/workflows/ci.yml`): typecheck, lint, Prettier, Vitest,
  library build and `npm pack --dry-run`; a static Storybook build shared by the browser jobs;
  Chromium smoke + axe tests; the visual tests; WebKit and Firefox smoke tests as a matrix. Reports
  and visual diffs are uploaded on failure. A CI badge in the README.
- **Accessibility preferences**, each honoured from the OS and from an attribute so an app (and
  Storybook's new Contrast, Motion and System-glass toolbar items) can force it:
  Reduce Transparency (`prefers-reduced-transparency` / `data-glass="off"`), Increased Contrast
  (`prefers-contrast: more` / `data-contrast="more"`: near-opaque material under the glass, a
  hairline edge, darker secondary and tertiary text, separators and tracks, deeper fills, a 3px
  focus outline), Reduced Motion (`prefers-reduced-motion` / `data-motion="reduce"`: transitions,
  springs, the spinner and the pointer highlight) and Forced Colors (glass layers hidden, system
  palette for borders, state and focus). Without a `glass` scope, Reduce Transparency now makes
  every surface solid. New `src/styles/a11y.css`.
- **Automated accessibility tests.** `e2e/a11y.spec.ts` runs axe (`@axe-core/playwright`) over
  every story in light and dark, the main stories in Increased Contrast, `glass="off"`, `lite`
  and Reduced Motion, keyboard tests for the custom components (TabBar, PageControl, Stepper,
  NumberField, OTPField, Switch, Checkbox, Toggle, Tabs, Popover, ScrollArea) and checks that each
  preference changes what is drawn. `npm run a11y` prints axe violations by rule.
- **Performance mode.** `<ThemeProvider glass="auto | full | lite | off">`, written to
  `data-glass` on the scope and its overlay host (or set `data-glass` on any ancestor).
  `lite` draws every surface as frost (blur, tint, baked rim; no displacement maps or SVG
  filters), `off` draws solid materials as with Reduce Transparency, and `auto` picks `off` for
  `prefers-reduced-transparency`, `lite` on a weak device (Save-Data, ≤ 2 cores or ≤ 2 GB,
  or ≤ 4 cores with ≤ 4 GB or a small touch-only screen) and `full` otherwise. New exports:
  `useGlassMode`, `detectGlassMode`, `resolveGlassMode`, `readGlassEnvironment`, `GLASS_MODES`
  and the `GlassMode` types. Storybook gets a Glass toolbar control.
- `npm run perf` and the `Overview/Performance` story: phone-sized measurements under CPU
  throttling (first render, long tasks, map cost, scroll frame cost, compositor render passes,
  cache and filter counts). `window.__LQ_PERF__` exposes the engine's counters.

- **Cross-browser smoke tests.** `npm run test:browsers` builds Storybook and runs Playwright on
  Chromium, WebKit and Firefox: no console errors, overlays open and close, keyboard input, the
  material tier each engine picks, and the accent tokens each engine resolves.
  `npm run test:browsers:shots` writes light and dark screenshots per browser, including a
  Chromium run with Safari's user agent to preview the Safari tier.
- README: a browser support table and what degrades where.
- `Controls/Input` story `Types` (number, search, date, time, email).

### Changed

- **The npm package is named `liquid-glass-elements`** (`liquid-glass-ui` on npm belongs to
  someone else). Imports are `liquid-glass-elements`, `liquid-glass-elements/utils`,
  `liquid-glass-elements/preset`, `liquid-glass-elements/styles.css` and so on, and the CLI command
  is `liquid-glass-elements` (`npx liquid-glass-elements@latest add button`); running it from
  GitHub with `npx github:kejie1/liquid-glass-ui` still works. The display name stays
  "Liquid Glass UI".
- GitHub Actions moved to their Node 24 majors (checkout v7, setup-node v7, cache v6, upload-artifact v7, download-artifact v8, configure-pages v6, upload-pages-artifact v5, deploy-pages v5), which clears the Node 20 deprecation warnings.
- The "Update visual baselines" workflow also runs on a push that edits `e2e/.update-baselines` and commits the regenerated baselines (Ubuntu), so an intended visual change no longer needs a manual dispatch; push once more afterwards so CI runs on the new baselines.
- Drawers can now be dragged away like sheets (see above); the drag starts anywhere on the panel
  that is not a control, not only on the grabber.
- `SheetContent` accepts `side="left"` (used by Drawer).
- `@playwright/test` is pinned to an exact version (1.65.2) so CI and local runs use the same
  browsers.
- Contrast. Secondary and tertiary text are lighter in dark mode and the secondary grey is darker
  in light mode (AA on the usual surfaces). Accent fills that carry text (prominent buttons,
  Toggle, Switch, Checkbox) are 14% deeper and take black or white ink by relative luminance, so
  every accent passes 4.5:1 (orange, green and yellow fills now carry black text). Yellow accent
  text on light surfaces is a dark amber instead of olive. Tinted buttons and badges on the solid
  (`off`) material use a quiet accent wash and a lifted ink instead of a bright film.
- Long pages: a surface's blur, tint and refraction filter are in place from the first frame
  (only the displacement and specular images wait for the surface to come near the viewport), so
  nothing is built on the main thread while scrolling.
- Glass performance, with no visual change in `full` (screenshots are pixel-identical):
  surfaces far from the viewport build their maps and filters when they come near or the page
  is idle; the displacement and specular generators skip the flat interior of a surface;
  maps follow a continuously resizing surface once it settles (140 ms) instead of per size;
  filters are reference-counted and unused ones capped at 32 (was 256); the pointer highlight
  updates once per frame and ignores touch; the copy tier measures once per frame.

### Fixed

- **Popover tail rim.** The tail's clip path is now traced from the same field the glass rim is
  drawn from, so the rim is the same width on the slanted edges as on the body, and the faint
  "v" seam under the tip (a discontinuity in the wedge's interior distance) is gone, in light
  and dark, on all four sides.

- Accessible names and relations found by axe: `Popover` content is named (title, else
  trigger); `Select` inside a `Field` is named by its label; `TabsTrigger` no longer points
  `aria-controls` at a panel that is not rendered; a text-less, nameless `Avatar` is decorative
  instead of an unnamed image; a `ScrollArea` that scrolls is keyboard-focusable; the `Combobox`
  empty state is a status, not an empty listbox.
- Accent colours in Safari 16.4–17: the relative-colour tier is now gated on channel `calc()`,
  so those versions (early draft, `l` as a percentage) keep the color-mix values instead of
  losing every derived accent variable.
- Glass in browsers without any `backdrop-filter` (Firefox < 103 or with it disabled) now
  falls back to the clear tier's denser wash rather than a bare tint over sharp content. Safari
  15–17, which only has `-webkit-backdrop-filter`, is detected as supporting it.
- Inputs: the control is `box-sizing: border-box`, so without a CSS reset it no longer overflows
  the glass by its padding (which clipped the native date/time picker icon). Native appearance
  removed in Safari, no number spinners (WebKit, Blink, Gecko), no WebKit search decoration or
  cancel button, date and time values left-aligned and not collapsing when empty,
  and disabled text uses the same secondary grey in every browser (it was only dimmed in
  Safari). The placeholder colour has a fallback without `color-mix`.

## [0.1.0] - 2026-12-09

First release: an Apple Liquid Glass (iOS 26 / macOS Tahoe) React component kit, built on Radix
primitives, with light and dark materials and Tailwind v3/v4 integration.

### Added

- **Glass engine.** `GlassSurface` / `Glass` with a physical lens: per-pixel refraction from a
  signed-distance displacement map (Snell, n = 1.5), baked specular rims for light and dark,
  material tiers (regular, clear, thick, frost), elevations, squircle corners, a reduced-transparency
  fallback, and `LiquiBackdrop` for the content behind the glass. Panels with a pointer (Popover,
  the anchored ActionSheet) are one glass shape: panel and tail share one outline, refraction,
  rim and shadow, on every side and at any arrow offset.
- **Controls:** Button (glass, prominent, tinted, plain, destructive; icon sizes), Toggle,
  ToggleGroup, Switch, Checkbox, CheckboxGroup, RadioGroup, Slider, Stepper, NumberField,
  SearchField.
- **Forms and selection:** Input, Textarea, Field, Fieldset, Form (server errors, hidden inputs),
  Select, MultiSelect (chips with overflow or wrap, search, select-all with a mixed state, `max`,
  groups, keyboard and ARIA; also exported as `SelectMultiple`), Combobox, Autocomplete, OTPField.
- **Status:** Progress, Meter, ActivityIndicator, Badge, Avatar.
- **Navigation:** Tabs, TabBar, NavigationBar, Menubar, NavigationMenu, PageControl, Toolbar.
- **Content:** Card, List, Accordion, Collapsible, ScrollArea, Separator.
- **Overlays:** Popover, Dialog (alert), Sheet, ActionSheet (sheet or anchored popover),
  DropdownMenu, ContextMenu, Tooltip, PreviewCard, Toast.
- **Accent theming** like iOS's app tint: one source, `--lg-accent`, from which hover, pressed,
  tints, borders, the focus halo, selection, the dark-mode variant and the ink on filled controls
  are derived in CSS. Thirteen Apple system-colour presets (`data-accent="purple"`), any custom
  colour, `ThemeProvider` (accent and light / dark / system appearance, nestable, overlays follow
  the scope) and `accentStyle()`.
- **Theme tokens** as CSS custom properties (`tokens.css`), a Tailwind v4 theme (`theme.css`)
  and a Tailwind v3 preset (`liquid-glass-elements/preset`); the compiled stylesheet is
  `liquid-glass-elements/styles.css` and ships without Tailwind preflight.
- Storybook with light / dark, wallpaper and accent toolbars and overview boards.

### Attribution

The refraction kernel in `src/vendor/liqui/` is adapted from
[@liqui-design/glass](https://github.com/leefanv/liqui-design) (see
[liqui.design](https://liqui.design/docs/handbook/glass)), Copyright (c) 2026 Fan Li, MIT License.

[Unreleased]: https://github.com/kejie1/liquid-glass-ui/compare/v0.7.1...HEAD
[0.7.1]: https://github.com/kejie1/liquid-glass-ui/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/kejie1/liquid-glass-ui/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/kejie1/liquid-glass-ui/compare/v0.5.3...v0.6.0
[0.5.3]: https://github.com/kejie1/liquid-glass-ui/compare/v0.5.2...v0.5.3
[0.5.2]: https://github.com/kejie1/liquid-glass-ui/compare/v0.5.1...v0.5.2
[0.5.1]: https://github.com/kejie1/liquid-glass-ui/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/kejie1/liquid-glass-ui/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/kejie1/liquid-glass-ui/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/kejie1/liquid-glass-ui/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/kejie1/liquid-glass-ui/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/kejie1/liquid-glass-ui/releases/tag/v0.2.0
