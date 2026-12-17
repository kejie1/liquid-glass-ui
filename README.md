<div align="center">

**English** | [简体中文](https://github.com/kejie1/liquid-glass-ui/blob/main/README.zh-CN.md)

  <a href="https://kejie1.github.io/liquid-glass-ui/en/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/kejie1/liquid-glass-ui/main/docs/assets/landing-en-dark.webp">
      <img src="https://raw.githubusercontent.com/kejie1/liquid-glass-ui/main/docs/assets/landing-en-light.webp" width="100%" alt="Liquid Glass UI homepage with a brightness slider and toolbar over flowing blue glass. Open the interactive demo.">
    </picture>
  </a>

# Liquid Glass UI

**React components in the style of Apple's Liquid Glass (iOS 26 / macOS Tahoe): glass that refracts what is behind it.**

Built on [Radix UI](https://www.radix-ui.com/) primitives · compatible with the shadcn CLI and registry · npm package [`liquid-glass-elements`](https://www.npmjs.com/package/liquid-glass-elements)

[![npm](https://img.shields.io/npm/v/liquid-glass-elements?logo=npm&label=npm)](https://www.npmjs.com/package/liquid-glass-elements)
[![downloads](https://img.shields.io/npm/dm/liquid-glass-elements?logo=npm&label=downloads)](https://www.npmjs.com/package/liquid-glass-elements)
[![CI](https://github.com/kejie1/liquid-glass-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/kejie1/liquid-glass-ui/actions/workflows/ci.yml)
[![size](https://img.shields.io/badge/gzip-Button%2011%20kB%20%C2%B7%20CSS%2020%20kB-0a84ff)](https://github.com/kejie1/liquid-glass-ui/blob/main/size-budget.json)
[![license](https://img.shields.io/npm/l/liquid-glass-elements)](https://github.com/kejie1/liquid-glass-ui/blob/main/LICENSE)

[**Docs & live examples**](https://kejie1.github.io/liquid-glass-ui/en/docs/) · [Storybook](https://kejie1.github.io/liquid-glass-ui/storybook/) · [Changelog](https://github.com/kejie1/liquid-glass-ui/blob/main/CHANGELOG.md)

</div>

## Why

- **Real refraction, graceful fallback**: on Chromium an SVG displacement map bends the edges like a lens; Safari and Firefox get frosted glass with the same shapes, strokes and highlights.
- **57 components, light and dark**: buttons, forms, date and time pickers, tables, tab bars, toolbars, menus, dialogs, sheets, toasts… keyboard-accessible, with Radix behaviour underneath.
- **One variable for the accent**: 13 Apple system-colour presets or any colour; hover, pressed, tints, focus ring and the dark variant are derived for you.
- **Accessible by default**: Reduce Transparency, Increase Contrast, Reduce Motion and forced colours are honoured; every story passes axe with zero violations.
- **Fits your stack**: TypeScript types, React 18.2+ / 19, Next.js App Router (`'use client'` already set, no dark-mode flash), and CSS that never resets your page or overrides your Tailwind classes.

<p align="center">
  <img src="https://raw.githubusercontent.com/kejie1/liquid-glass-ui/main/docs/assets/glass-motion.webp" alt="Animation: a pointer sweeps across a glass card and the highlight follows it, then flips a switch, drags a slider and changes a segmented control" width="480">
</p>

## Quick start

```bash
npm install liquid-glass-elements
```

```tsx
import 'liquid-glass-elements/styles.css'
import { Button, ThemeProvider } from 'liquid-glass-elements'

export function App() {
  return (
    <ThemeProvider accent="blue" theme="system" glass="auto">
      <Button variant="prominent">Continue</Button>
    </ThemeProvider>
  )
}
```

`ThemeProvider` sets the accent, light / dark and the glass mode (`full`, `lite`, `off` or `auto`) once, for menus and dialogs too. More in the [docs](https://kejie1.github.io/liquid-glass-ui/en/docs/); for Next.js see [Using with Next.js](https://kejie1.github.io/liquid-glass-ui/en/docs/installation/#nextjs) and the [runnable example](https://github.com/kejie1/liquid-glass-ui/tree/main/examples/nextjs).

## Components

| Group      | Components                                                                                                                                                |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Controls   | Button, Badge, Checkbox, CheckboxGroup, Input, NumberField, RadioGroup, SearchField, Select, Slider, Stepper, Switch, Tabs, Textarea, Toggle, ToggleGroup |
| Forms      | Field, Fieldset, Form, Autocomplete, Combobox, MultiSelect, OTPField, DatePicker, TimePicker                                                              |
| Content    | List, Table, Accordion, Collapsible, Avatar, Empty, ScrollArea, Separator                                                                                 |
| Navigation | TabBar, Toolbar, NavigationBar, NavigationMenu, Menubar, Breadcrumb, Pagination, PageControl                                                              |
| Overlays   | Dialog, Sheet, Drawer, ActionSheet, Popover, Tooltip, PreviewCard, DropdownMenu, ContextMenu, Toast                                                       |
| Status     | Progress, Meter, ActivityIndicator, Skeleton                                                                                                              |
| Material   | GlassSurface, Card                                                                                                                                        |

Every component has a page with live examples, a props table, accessibility notes and copy-paste code: [browse the docs](https://kejie1.github.io/liquid-glass-ui/en/docs/) or [Storybook](https://kejie1.github.io/liquid-glass-ui/storybook/).

## Installation options

- **npm package** (recommended): `npm install liquid-glass-elements`, as above.
- **Our CLI**, to copy the source into any React project: `npx liquid-glass-elements@latest init`, then `npx liquid-glass-elements@latest add button`. [How it works](https://kejie1.github.io/liquid-glass-ui/en/docs/installation/#other-install-methods)
- **shadcn CLI**, if your project already uses shadcn: `npx shadcn@latest add https://kejie1.github.io/liquid-glass-ui/r/dialog.json`. [Registry details](https://kejie1.github.io/liquid-glass-ui/en/docs/installation/#other-install-methods)
- **Manual**: copy a component's files and the one stylesheet from its docs page. [Guide](https://kejie1.github.io/liquid-glass-ui/en/docs/installation/#other-install-methods)

## Learn more

- [Theme and glass modes](https://kejie1.github.io/liquid-glass-ui/en/docs/theme/): accent presets, custom colours, `ThemeScript`, layering
- [Accessibility](https://kejie1.github.io/liquid-glass-ui/en/docs/accessibility/) · [Browser support](https://kejie1.github.io/liquid-glass-ui/en/docs/browser-support/)
- [`llms.txt`](https://kejie1.github.io/liquid-glass-ui/llms.txt) for AI assistants
- [Changelog](https://github.com/kejie1/liquid-glass-ui/blob/main/CHANGELOG.md) · [Contributing](https://github.com/kejie1/liquid-glass-ui/blob/main/CONTRIBUTING.md) · [Issues](https://github.com/kejie1/liquid-glass-ui/issues)

## License

[MIT](https://github.com/kejie1/liquid-glass-ui/blob/main/LICENSE). The optics are adapted from the MIT-licensed [@liqui-design/glass](https://github.com/leefanv/liqui-design) (Copyright © 2026 Fan Li).

The npm package `liquid-glass-ui` belongs to someone else and is unrelated; this project is published as [`liquid-glass-elements`](https://www.npmjs.com/package/liquid-glass-elements). Every release is published from GitHub Actions with [provenance](https://docs.npmjs.com/generating-provenance-statements); verify it with `npm audit signatures`.
