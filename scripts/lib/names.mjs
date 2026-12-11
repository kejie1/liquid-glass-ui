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
