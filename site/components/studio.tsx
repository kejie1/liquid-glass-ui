'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { LiquiBackdrop } from '@lg/vendor/liqui/backdrop'
import { Switch } from '@lg/components/Switch'
import { GlassModeContext } from '@lg/vendor/liqui/modeContext'
import { GITHUB } from '@/lib/site'
import { LanguageSelect, SearchTriggerFull, SearchTriggerSm, ThemeSwitch } from './chrome'
import { StudioControls, initial, StudioIcon as Icon } from './studio-controls'
import GlassFlow from './glass-flow'
import photo from './studio-assets/studio.webp'
import './studio.css'

const example = `import { useState } from 'react'
import { Slider } from 'liquid-glass-elements'

export function Brightness() {
  const [value, setValue] = useState([100])
  return (
    <Slider
      aria-label="Brightness"
      min={45}
      max={145}
      value={value}
      onValueChange={setValue}
    />
  )
}`

function Copy({ value, zh, command = false }: { value: string; zh: boolean; command?: boolean }) {
  const [status, set] = useState<'idle' | 'copied' | 'failed'>('idle')
  useEffect(() => {
    if (status === 'idle') return
    const timeout = window.setTimeout(() => set('idle'), 1900)
    return () => window.clearTimeout(timeout)
  }, [status])
  const label =
    status === 'copied'
      ? zh
        ? '已复制'
        : 'Copied'
      : status === 'failed'
        ? zh
          ? '请手动复制'
          : 'Select to copy'
        : zh
          ? '复制'
          : 'Copy'
  return (
    <button
      type="button"
      className="copy"
      title={label}
      aria-label={command ? label + ' ' + value : label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          set('copied')
        } catch {
          const code = document.querySelector(
            command ? '.site-studio .copy code' : '.site-studio pre code',
          )
          if (code) {
            const range = document.createRange()
            range.selectNodeContents(code)
            const selection = window.getSelection()
            selection?.removeAllRanges()
            selection?.addRange(range)
          }
          set('failed')
        }
      }}
    >
      {command ? <code>{value}</code> : label}
      <Icon name={status === 'copied' ? 'check' : 'copy'} size={17} />
      <span role="status" className={command && status === 'failed' ? 'fallback' : 'sr-only'}>
        {status === 'idle' ? '' : label}
      </span>
    </button>
  )
}

export function Studio({
  lang,
  dark,
  navigation,
  command,
}: {
  lang: 'zh' | 'en'
  dark: boolean
  navigation: ReactNode
  command: string
}) {
  const zh = lang === 'zh'
  const [settings, set] = useState(initial)
  const [rose, colour] = useState(false)
  const [glass, changeGlass] = useState<boolean | null>(null)
  const [moving, play] = useState(false)
  const [panel, open] = useState<'menu' | 'code' | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [light, contrast, strength, temperature] = settings
  const tint =
    (temperature < 0 ? 'rgb(30 118 255 / ' : 'rgb(255 146 48 / ') +
    Math.abs(temperature) / 155 +
    ')'
  const filter =
    (rose ? 'hue-rotate(82deg) ' : '') +
    (dark ? 'invert(1) hue-rotate(180deg) saturate(1.15) ' : '') +
    'brightness(' +
    light +
    '%) contrast(' +
    contrast +
    '%) saturate(' +
    strength +
    '%)'
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const transparency = matchMedia('(prefers-reduced-transparency: reduce)')
    const sync = () => play(!media.matches)
    const setGlass = () => changeGlass(!transparency.matches)
    setGlass()
    transparency.addEventListener('change', setGlass)
    sync()
    media.addEventListener('change', sync)
    return () => {
      media.removeEventListener('change', sync)
      transparency.removeEventListener('change', setGlass)
    }
  }, [])
  useEffect(() => {
    if (panel) dialog.current?.showModal()
  }, [panel])
  const glassLabel = zh ? '玻璃效果' : 'Glass effect'
  const codeLabel = zh ? '滑块代码' : 'Slider code'
  const navLabel = zh ? '导航' : 'Navigation'
  return (
    <div className={'site-studio' + (dark ? ' night' : '')}>
      <LiquiBackdrop
        className="stage"
        backdrop={
          <div className="land" aria-hidden="true">
            <div className="photo" style={{ backgroundImage: 'url(' + photo.src + ')', filter }}>
              <GlassFlow src={photo.src} running={moving && !panel} />
              <div className="tone-filter" style={{ backgroundColor: tint }} />
            </div>
            <div className="wash" />
          </div>
        }
      >
        <header className="top wrap">
          <Link prefetch={false} href={'/' + lang} className="brand">
            <span className="mark" aria-hidden="true">
              <i />
              <i />
            </span>
            Liquid Glass UI
          </Link>
          <nav aria-label={navLabel}>{navigation}</nav>
          <div className="utilities">
            <SearchTriggerFull className="site-home-search" />
            <SearchTriggerSm className="compact-search" />
            <LanguageSelect />
            <ThemeSwitch />
            <a className="desktop-github" href={GITHUB} aria-label="GitHub">
              <Icon name="github" size={20} />
            </a>
            <button aria-label={navLabel} className="mobile-menu" onClick={() => open('menu')}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M3 6h14M3 14h14" />
              </svg>
            </button>
          </div>
        </header>
        <div className="intro" id="main" tabIndex={-1}>
          <h1 className="specimen" id="site-hero-title">
            <span className="editorial" lang="en">
              Liquid <em>Glass</em>
            </span>
          </h1>
          <p>
            {zh
              ? '57 个 React 组件，基于 Radix UI 构建。'
              : '57 React components built on Radix UI.'}
          </p>
          <div className="actions">
            <Link prefetch={false} className="start" href={'/' + lang + '/docs/installation'}>
              {zh ? '快速开始' : 'Get started'}
              <Icon name="right" size={18} />
            </Link>
            <Copy zh={zh} value={command} command />
          </div>
        </div>
        <GlassModeContext.Provider value={glass === false ? 'off' : 'full'}>
          <StudioControls
            zh={zh}
            settings={settings}
            set={set}
            swap={() => {
              colour((v) => !v)
              set(initial)
            }}
          />
        </GlassModeContext.Provider>
        <div className="caption wrap">
          <label className="scene">
            <Switch
              aria-label={glassLabel}
              checked={glass !== false}
              onCheckedChange={changeGlass}
            />
            <span>{glassLabel}</span>
          </label>
          <div className="scene-links">
            <button className="motion" onClick={() => play((v) => !v)}>
              <Icon name={moving ? 'pause' : 'play'} size={16} />
              {moving ? (zh ? '暂停动效' : 'Pause') : zh ? '播放动效' : 'Play'}
            </button>
            <button onClick={() => open('code')}>
              <Icon name="code" size={19} />
              {codeLabel}
            </button>
          </div>
        </div>
        <dialog
          ref={dialog}
          aria-labelledby="studio-modal-title"
          onClose={() => open(null)}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close()
          }}
        >
          <div className="modal-body">
            <div className="modal-head">
              <h2 id="studio-modal-title">{panel === 'code' ? codeLabel : navLabel}</h2>
              <button aria-label={zh ? '关闭' : 'Close'} onClick={() => dialog.current?.close()}>
                <Icon name="x" />
              </button>
            </div>
            {panel === 'menu' ? (
              <nav>
                {navigation}
                <a className="site-home-link" href={GITHUB}>
                  GitHub
                </a>
              </nav>
            ) : (
              <>
                <pre>
                  <code>{example}</code>
                </pre>
                <div className="modal-actions">
                  <Link prefetch={false} href={'/' + lang + '/docs/components/slider'}>
                    {zh ? '滑块文档' : 'Slider docs'} ↗
                  </Link>
                  <Copy value={example} zh={zh} />
                </div>
              </>
            )}
          </div>
        </dialog>
      </LiquiBackdrop>
    </div>
  )
}
