import type { GlassMode } from '../vendor/liqui/mode'

/** What the theme script sets before the first paint. */
export interface ThemeScriptOptions {
  /** The appearance to start with (`system` follows the OS). Default `system`. */
  theme?: 'light' | 'dark' | 'system'
  /** The glass mode; `auto` is resolved for the device. Unset leaves `data-glass` alone. */
  glass?: GlassMode
  /**
   * localStorage key of the user's choice (`light`, `dark` or `system`), written by
   * `useTheme().setTheme` when the ThemeProvider has the same `storageKey`. It wins over `theme`.
   */
  storageKey?: string
}

/** The value a string becomes inside the script; JSON is valid JS. `<` is escaped for HTML. */
const js = (v: unknown) => JSON.stringify(v ?? null).replace(/</g, '\\u003c')

/**
 * The script's source. It runs in the page before anything is painted, so it is plain ES5 with
 * no imports, and it never throws (private mode can deny localStorage). It sets on `<html>`:
 *
 * - `data-theme="light|dark"`, the `dark` class and `color-scheme`;
 * - `data-glass` (with `auto` resolved by the same rules as `detectGlassMode`);
 * - `data-contrast="more"` when the system asks for more contrast;
 * - `data-lg-theme-script`, so the top-level ThemeProvider keeps `<html>` in sync afterwards.
 *
 * Put `suppressHydrationWarning` on `<html>`: the attributes are not in the server markup.
 */
export function getThemeScript({ theme = 'system', glass, storageKey }: ThemeScriptOptions = {}) {
  return `(function(t,g,k){try{var e=document.documentElement,w=window,n=navigator,m=function(q){return!!w.matchMedia&&w.matchMedia(q).matches};if(k){try{var s=w.localStorage.getItem(k);if(s==='light'||s==='dark'||s==='system')t=s}catch(x){}}var r=t==='system'?(m('(prefers-color-scheme: dark)')?'dark':'light'):t==='dark'?'dark':'light';e.setAttribute('data-theme',r);e.classList[r==='dark'?'add':'remove']('dark');e.style.colorScheme=r;if(g){if(g==='auto'){var c=n.hardwareConcurrency||0,y=n.deviceMemory||0,sc=w.screen||{},side=Math.min(sc.width||1/0,sc.height||1/0),tch=m('(pointer: coarse)')&&!m('(any-pointer: fine)');g=m('(prefers-reduced-transparency: reduce)')?'off':(n.connection&&n.connection.saveData===true)||(c&&c<=2)||(y&&y<=2)||(c&&c<=4&&((y&&y<=4)||(tch&&side<=480)))?'lite':'full'}else if(g!=='full'&&g!=='lite'&&g!=='off')g='full';e.setAttribute('data-glass',g)}if(m('(prefers-contrast: more)'))e.setAttribute('data-contrast','more');e.setAttribute('data-lg-theme-script','')}catch(x){}})(${js(theme)},${js(glass)},${js(storageKey)})`
}

export interface ThemeScriptProps extends ThemeScriptOptions {
  /** Content Security Policy nonce for the inline script. */
  nonce?: string
}

/**
 * A blocking inline script that sets the appearance, glass mode and contrast on `<html>`
 * before the first paint, so `theme="system"` or a stored choice never flashes light. Render it
 * in `<head>` (or first in `<body>`), with the same options as the ThemeProvider:
 *
 *   <html lang="en" suppressHydrationWarning>
 *     <head><ThemeScript theme="system" glass="auto" storageKey="lg-theme" /></head>
 *     <body><ThemeProvider theme="system" glass="auto" storageKey="lg-theme">…
 *
 * Without React, put `getThemeScript(options)` in a `<script>` tag of the HTML yourself.
 */
export function ThemeScript({ nonce, ...options }: ThemeScriptProps) {
  return (
    <script
      nonce={nonce}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: getThemeScript(options) }}
    />
  )
}
