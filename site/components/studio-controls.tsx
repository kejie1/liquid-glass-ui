'use client'

import { useState } from 'react'
import { GlassSurface } from '@lg/components/GlassSurface'
import { Toolbar, ToolbarButton } from '@lg/components/Toolbar'
import { Slider } from '@lg/components/Slider'
import { Button } from '@lg/components/Button'

const icon = {
  pause: <path strokeWidth="3.3" d="M8 5v14M16 5v14" />,
  play: <path fill="currentColor" d="M7 4.5 19.5 12 7 19.5Z" />,
  tones: (
    <>
      <circle cx="9" cy="10" r="6.5" />
      <circle cx="15.3" cy="14" r="6.5" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.3" />
      <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1m0-15.6-2.1 2.1M6.3 17.7l-2.1 2.1" />
    </>
  ),
  contrast: (
    <>
      <circle cx="12" cy="12" r="9.25" />
      <path fill="currentColor" stroke="none" d="M12 2.8a9.2 9.2 0 0 1 0 18.4Z" />
    </>
  ),
  saturation: (
    <>
      <path d="M12 2C10.8 4.5 4.8 10.2 4.8 14.5a7.2 7.2 0 0 0 14.4 0C19.2 10.2 13.3 4.5 12 2Z" />
      <path d="M8.3 14.8a3.9 3.9 0 0 0 3.4 3.5" />
    </>
  ),
  warmth: (
    <>
      <path d="M8.5 14.2V5a3 3 0 0 1 6 0v9.2a4.8 4.8 0 1 1-6 0Z" />
      <path d="M11.5 10v7M18 5h2m-2 4h1.5" />
      <circle cx="11.5" cy="17.6" r="1.2" fill="currentColor" />
    </>
  ),
  undo: (
    <>
      <path d="M3.1 5.5v5.3h5.4" />
      <path d="M3.4 10.4a8.5 8.5 0 1 1 1.9 7.5" />
    </>
  ),
  right: <path d="M4 12h15m-6.8-6.5L19 12l-6.8 6.5" />,
  out: <path d="M5 19 19 5M6.5 5H19v12.5" />,
  copy: (
    <>
      <rect x="8" y="8" width="12.5" height="13" rx="2.8" />
      <path d="M15.5 4.8A2.5 2.5 0 0 0 13.2 3H6a3 3 0 0 0-3 3v7a2.5 2.5 0 0 0 1.9 2.5" />
    </>
  ),
  check: <path d="m4 12 5.2 5.2L20 6.7" />,
  x: <path d="m6 6 12 12M6 18 18 6" />,
  code: <path d="m7.5 6.7-5.2 5.3 5.2 5.3m9-10.6 5.2 5.3-5.2 5.3M14.4 4l-4.8 16" />,
  github: (
    <path
      stroke="none"
      fill="currentColor"
      d="M12 .9a11.4 11.4 0 0 0-3.6 22.2c.6.1.8-.3.8-.6v-2.2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.6 1.3 3.3 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.4 3.2 1.2a11.4 11.4 0 0 1 5.8 0c2.2-1.6 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.1v3.3c0 .3.2.7.8.6A11.4 11.4 0 0 0 12 .9Z"
    />
  ),
}

export function StudioIcon({ name, size = 20 }: { name: keyof typeof icon; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icon[name]}
    </svg>
  )
}

const presets = [
  ['sun', '亮度', 'Brightness', 45, 145, 100],
  ['contrast', '对比度', 'Contrast', 55, 155, 100],
  ['saturation', '饱和度', 'Saturation', 0, 180, 100],
  ['warmth', '色温', 'Warmth', -65, 65, 0],
] as const

export const initial: number[] = presets.map((p) => p[5])

export function StudioControls({
  zh,
  swap,
  settings,
  set,
}: {
  zh: boolean
  swap: () => void
  settings: number[]
  set: (values: number[]) => void
}) {
  const [tool, pick] = useState(0)
  const key = zh ? 1 : 2,
    current = presets[tool] ?? presets[0],
    selected = settings[tool] ?? current[5]
  const undo = zh ? '还原所有调整' : 'Reset adjustments',
    change = zh ? '切换背景色调' : 'Change backdrop colour'
  return (
    <div className="editor" aria-label={zh ? '背景调节' : 'Backdrop adjustments'} role="group">
      <GlassSurface radius="pill" material="regular" elevation="float" className="level">
        <span className="metric">{current[key]}</span>
        <Slider
          aria-label={current[key]}
          min={current[3]}
          max={current[4]}
          value={[selected]}
          onValueChange={([n = selected]) => set(settings.map((v, i) => (tool === i ? n : v)))}
        />
        <output>
          {selected}
          {current[0] === 'warmth' ? '°' : '%'}
        </output>
      </GlassSurface>
      <div className="dock">
        <Button
          size="icon-lg"
          variant="glass"
          className="round"
          aria-label={change}
          title={change}
          onClick={swap}
        >
          <StudioIcon name="tones" size={27} />
        </Button>
        <Toolbar className="palette" aria-label={zh ? '调整工具' : 'Adjustments'}>
          {presets.map((preset, i) => (
            <ToolbarButton
              key={preset[0]}
              title={preset[key]}
              aria-label={preset[key]}
              aria-pressed={i === tool}
              onClick={() => pick(i)}
            >
              <StudioIcon name={preset[0]} size={26} />
            </ToolbarButton>
          ))}
        </Toolbar>
        <Button
          size="icon-lg"
          variant="glass"
          className="round"
          aria-label={undo}
          title={undo}
          onClick={() => {
            set(initial)
            pick(0)
          }}
        >
          <StudioIcon name="undo" size={27} />
        </Button>
      </div>
    </div>
  )
}
