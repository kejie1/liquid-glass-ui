# Docs site

The documentation site for `liquid-glass-elements` (built on Radix UI): one page per component with a live
**Preview / Code**, install tabs (**npm**, our **CLI**, the **shadcn CLI** for the compatible registry, **Manual**), usage,
examples, the **API reference** and **accessibility** notes, in English and Chinese, light and dark.

Next.js 16 (App Router, `output: 'export'`) + [Fumadocs](https://fumadocs.dev) 16 (notebook layout,
static Orama search, i18n). Live at https://kejie1.github.io/liquid-glass-ui/, with Storybook at
`/storybook/`.

## Run it

```bash
npm ci                    # repository root first: the site uses its React, Radix and the library source
npm run docs:props        # generated/props/*.json (props tables)
cd site
npm ci                    # .npmrc has legacy-peer-deps, so React comes from the root (one copy)
npm run dev               # http://localhost:3100/liquid-glass-ui/en/docs
npm run build             # static site in site/out (basePath /liquid-glass-ui)
DOCS_BASE_PATH= npm run build   # the same, served from the root of a local server
```

## What is generated, what is written by hand

| Content                                                | Source                                                                                                                           |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Sidebar                                                | one Components group, A–Z (`scripts/generate.mjs`); the story category shows as a tag on the page                                |
| Title, one-line description (en/zh)                    | `i18n/components.json`                                                                                                           |
| Live previews + copy-ready code                        | `src/components/*/*.stories.tsx` (rendered live, code from the AST, imports rewritten to the package, helpers inlined, Prettier) |
| Example titles and descriptions                        | story name and JSDoc (en), `i18n/stories/titles.zh.json` and `i18n/stories/zh.json` (zh)                                         |
| Guides: Theme, Next.js, Accessibility, Browser support | the Storybook guides (`i18n/guides/en/*.mdx`, `src/docs/*.mdx`), converted by `scripts/generate.mjs`                             |
| Install tabs (registry URL, CLI name, npm deps, files) | `cli/manifest.json`, `cli/lib/transform.mjs` (the same transform `add` uses)                                                     |
| API reference                                          | `generated/props/<Folder>.json` (`npm run docs:props`: JSDoc + `i18n/props`)                                                     |
| Accessibility                                          | `i18n/a11y.json`                                                                                                                 |
| Introduction, Installation (`content/docs/*.mdx`)      | hand-written (en + `.zh.mdx`)                                                                                                    |

`npm run generate` writes `content/docs/components/*.mdx`, the four guide pages,
`lib/generated/stories.ts` and `lib/generated/frames.json` (all gitignored). Stories that open
themselves (`parameters.docs.story.inline: false`: dialogs, sheets, menus) render in a frame
(`app/[lang]/preview/…`) so they stay inside their example. `npm run check:examples` compiles every
example as its own file against the package, the way it is pasted into an app.

## Deployment

GitHub Pages (`https://kejie1.github.io/liquid-glass-ui/`) serves one artifact, put together by
`site/scripts/assemble.mjs` in `.github/workflows/pages.yml`:

| URL                                  | From                                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `/` → `/en/` or `/zh/`               | `site/public/index.html` (language redirect; `/#anchor` goes to the docs, `/?path=…` to `/storybook/?path=…`) |
| `/en/`, `/zh/` (landing page)        | `site/out` (`app/[lang]/page.tsx`, `components/landing.tsx`)                                                  |
| `/en/docs/…`, `/zh/docs/…`           | `site/out`                                                                                                    |
| `/storybook/`                        | `storybook-static` (relative URLs, works in a sub-folder)                                                     |
| `/r/<name>.json`, `/r/registry.json` | `generated/site/r` — the URLs they always had                                                                 |
| `/llms.txt`, `/llms-full.txt`        | `generated/site` — the URLs they always had                                                                   |

Locally:

```sh
npm run build-storybook          # also writes generated/site and generated/props
npm run build --prefix site
node site/scripts/assemble.mjs   # -> _site
node site/scripts/smoke.mjs      # serves _site under /liquid-glass-ui/ and opens every page
```

CI (`docs-site` job in `.github/workflows/ci.yml`) runs the site typecheck, `npm run check:examples`
(every example on the site compiled as its own file against the package), the build, and the smoke
test above, so a story, props or data change that breaks the site fails the PR. The e2e and visual
tests keep testing `storybook-static`.

Docs links in `scripts/registry.mjs` (each item's `meta.docs`), `scripts/llms.mjs` and the README
point to the site's pages (`scripts/lib/names.mjs` → `componentPage`, `guidePage`).

## The site's look

The landing page (`components/landing.tsx`) is the library's own glass on a wallpaper: every
control on it is a live component from `src/`. The docs pages keep a plain reading area (Apple
keeps Liquid Glass off the content layer); their chrome is the library's: the theme switch is a
ToggleGroup, the language switch a DropdownMenu, the search trigger a SearchField capsule and the
code copy button a glass icon Button (`components/chrome.tsx`, `components/code-block.tsx`), drawn
as lite glass since there is nothing behind them to refract. `app/site.css` maps Fumadocs'
primary colour to `--lg-accent` and gives the top bar, sidebar, table of contents and search
dialog the library's shapes and frost, with solid fallbacks for Reduce Transparency.
