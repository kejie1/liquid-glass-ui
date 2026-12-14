// Names shared by the docs, the shadcn registry and llms.txt.

/** `DatePicker` → `date-picker`, `OTPField` → `otp-field`, `TabBar` → `tab-bar`. */
export function kebab(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
}

/** Where the registry is served (the docs site's Pages URL). */
export const SITE = 'https://kejie1.github.io/liquid-glass-ui'
/** The namespace to put in components.json `registries`. */
export const NAMESPACE = '@liquid-glass'
/** The registry's base item: the glass engine, theme, tokens, all CSS and the helpers. */
export const CORE_ITEM = 'liquid-glass'
/** Storybook, published under the docs site. */
export const STORYBOOK = `${SITE}/storybook`
/** A component's page on the docs site (`lang`: `en` or `zh`). */
export const componentPage = (name, lang = 'en') =>
  `${SITE}/${lang}/docs/components/${kebab(name)}/`
/** A guide on the docs site: '' (introduction), installation (Next.js is its #nextjs section), theme, accessibility, browser-support. */
export const guidePage = (slug, lang = 'en') => `${SITE}/${lang}/docs/${slug ? `${slug}/` : ''}`
