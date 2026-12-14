# Docs site (preview)

A shadcn/ui-style documentation site for `liquid-glass-elements`: one page per component with a live
**Preview / Code**, install tabs (**shadcn CLI**, our **CLI**, **npm**, **Manual**), usage,
examples, the **API reference** and **accessibility** notes, in English and Chinese, light and dark.

Next.js 16 (App Router, `output: 'export'`) + [Fumadocs](https://fumadocs.dev) 16 (notebook layout,
static Orama search, i18n). Not deployed yet; Storybook is still the live site.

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
| Sidebar (categories and order)                         | story `meta.title` (`Controls/Button`) — `scripts/generate.mjs`                                                                  |
| Title, one-line description (en/zh)                    | `i18n/components.json`                                                                                                           |
| Live previews + copy-ready code                        | `src/components/*/*.stories.tsx` (rendered live, code from the AST, imports rewritten to the package, helpers inlined, Prettier) |
| Example descriptions                                   | story JSDoc (en), `i18n/stories/zh.json` (zh)                                                                                    |
| Install tabs (registry URL, CLI name, npm deps, files) | `cli/manifest.json`, `cli/lib/transform.mjs` (the same transform `add` uses)                                                     |
| API reference                                          | `generated/props/<Folder>.json` (`npm run docs:props`: JSDoc + `i18n/props`)                                                     |
| Accessibility                                          | `i18n/a11y.json`                                                                                                                 |
| Introduction, Installation (`content/docs/*.mdx`)      | hand-written (en + `.zh.mdx`)                                                                                                    |

`npm run generate` writes `content/docs/components/*.mdx` and `lib/generated/stories.ts`
(gitignored). Pages listed in `FULL` in `scripts/generate.mjs` get previews and examples; the rest get
title, install, API and accessibility plus a link to Storybook.

## Deployment plan (not done yet)

Target layout on GitHub Pages (`https://kejie1.github.io/liquid-glass-ui/`):

| URL                                  | From                                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------------------- |
| `/` → `/en/docs/` or `/zh/docs/`     | `site/public/index.html` (language redirect; `/?path=…` goes to `/storybook/?path=…`) |
| `/en/docs/…`, `/zh/docs/…`           | `site/out`                                                                            |
| `/storybook/`                        | `storybook-static` (relative URLs, works in a sub-folder)                             |
| `/r/<name>.json`, `/r/registry.json` | `generated/site/r` — **unchanged URLs**                                               |
| `/llms.txt`, `/llms-full.txt`        | `generated/site` — **unchanged URLs**                                                 |

`.github/workflows/pages.yml`, build job:

```yaml
- run: npm ci
- run: npm ci --prefix site
- run: npm run build-storybook # also runs site-files: generated/site + generated/props
- run: npm run build --prefix site # DOCS_BASE_PATH defaults to /liquid-glass-ui
- name: Assemble the Pages artifact
  run: |
    mkdir -p _site
    cp -r site/out/. _site/
    cp -r storybook-static _site/storybook
    rm -rf _site/storybook/r _site/storybook/llms.txt _site/storybook/llms-full.txt
    cp -r generated/site/. _site/       # r/, llms.txt, llms-full.txt at the root, as today
    test -f _site/r/registry.json && test -f _site/llms.txt && test -f _site/storybook/index.html
- uses: actions/upload-pages-artifact@v5
  with:
    path: _site
```

Also, in the same change:

- `.github/workflows/ci.yml`: a "Docs site" job (`npm ci`, `npm ci --prefix site`, `npm run docs:props`,
  `npm run build --prefix site`, then a Playwright smoke test that opens a few pages in both languages
  and fails on console errors), so a story or data change that breaks the site fails the PR.
- Links that point at Storybook pages move to the new site: `docs` in `scripts/registry.mjs`
  (each registry item), the component links in `scripts/llms.mjs`, the README, `package.json`
  `homepage` stays the root. Old deep links keep working through the redirect above.
- The e2e/visual tests keep testing `storybook-static` as today; nothing changes there.
