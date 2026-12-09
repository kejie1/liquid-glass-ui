# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

**Version scheme.** While the version is `0.x`, the API is still settling: a minor bump
(`0.1.0` → `0.2.0`) may contain breaking changes, a patch bump (`0.1.0` → `0.1.1`) never does.
From `1.0.0` on, breaking changes only come with a major bump.

## [Unreleased]

### Added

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

- Glass performance, with no visual change in `full` (screenshots are pixel-identical):
  surfaces far from the viewport build their maps and filters when they come near or the page
  is idle; the displacement and specular generators skip the flat interior of a surface;
  maps follow a continuously resizing surface once it settles (140 ms) instead of per size;
  filters are reference-counted and unused ones capped at 32 (was 256); the pointer highlight
  updates once per frame and ignores touch; the copy tier measures once per frame.

### Fixed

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
  and a Tailwind v3 preset (`liquid-glass-ui/preset`); the compiled stylesheet is
  `liquid-glass-ui/styles.css` and ships without Tailwind preflight.
- Storybook with light / dark, wallpaper and accent toolbars and overview boards.

### Attribution

The refraction kernel in `src/vendor/liqui/` is adapted from
[@liqui-design/glass](https://github.com/leefanv/liqui-design) (see
[liqui.design](https://liqui.design/docs/handbook/glass)), Copyright (c) 2026 Fan Li, MIT License.
