'use client'

import { useEffect, useRef } from 'react'

// Two curved glass sheets in front of a studio plate. A static mesh is bent in the
// vertex shader. Orthographic projection keeps the refracted scene aligned with the page.
const vertex = `
precision highp float;
attribute vec2 param;
uniform float phase, sheet, aspect;
varying vec3 norm;
varying vec2 surface;
varying vec2 screen;

vec3 point(float u,float v) {
  float p=phase;
  float x=u*2.-1.;
  float center;
  float height;
  float bend;
  float thickness;
  if(sheet<.5){
    float slow=sin(2.5*x-1.1*p);
    float lift=cos(3.6*x+.88*p);
    center=.726-.245*x*x-.096*x+.059*slow+.041*lift;
    height=.204+.082*sin(3.3*x+.6*p)+.054*cos(5.*x-.9*p);
    bend=.55*sin(x*3.8-p*.65);
    thickness=.066+.031*sin(4.2*x+.8*p);
  } else {
    center=.885-.135*x*x+.093*x+.08*cos(2.9*x+.75*p)+.039*sin(5.1*x-.76*p);
    height=.21+.073*cos(4.*x-.92*p);
    bend=-.56*cos(2.85*x+p);
    thickness=.108+.052*sin(3.5*x-.68*p);
  }
  float a=3.141593*v;
  float y=center-height*.5*cos(a);
  float z=thickness*sin(a)*(.45+.7*v)+bend*height*(v-.5)+.035*cos(x*4.+p);
  return vec3(u*aspect,y,z);
}
void main(){
  float u=param.x,v=param.y;
  vec3 pos=point(u,v);
  vec3 du=point(u+.001,v)-point(u-.001,v);
  vec3 dv=point(u,v+.001)-point(u,v-.001);
  norm=normalize(cross(du,dv));
  screen=vec2(pos.x/aspect,pos.y);
  surface=param;
  gl_Position=vec4(screen.x*2.-1.,1.-screen.y*2.,0.,1.);
}`
const fragment = `
precision highp float;
uniform sampler2D studio;
uniform float phase,sheet,aspect;
varying vec3 norm;
varying vec2 surface;
varying vec2 screen;
void main(){
  vec3 n=normalize(norm);
  vec3 eye=vec3(0.,0.,-1.);
  vec3 ray=refract(eye,n,1./1.485);
  vec3 shine=reflect(eye,n);
  float v=surface.y, u=surface.x;
  float face=max(n.z,0.);
  float fresnel=.04+.96*pow(1.-face,5.);
  float edge=min(v,1.-v);
  float rim=exp(-edge*15.);
  vec2 d=ray.xy*vec2(1./aspect,1.)*(.076+.067*sheet)/max(.6,-ray.z);
  vec3 color=texture2D(studio,screen+d).rgb;
  color.rb=vec2(texture2D(studio,screen+d*1.029).r,texture2D(studio,screen+d*.965).b);
  float stripe=dot(shine,normalize(vec3(.38*sin(phase*.57),.8,.36)));
  float broad=exp(-7.*pow(abs(stripe-.23),2.));
  float key=exp(-148.*pow(abs(stripe-.45),2.));
  float soft=exp(-30.*pow(abs(shine.x+.42*sin(phase+u*3.)),2.));
  float flare=pow(max(0.,cos(u*6.9+v*1.3+phase*1.32)),10.);
  vec3 sky=vec3(.81,.956,1.);
  vec3 core=vec3(.008,.21,.61);
  color=mix(color,core,.13+.15*sheet);
  color=mix(color,sky,.15*broad+.11*soft);
  float line=exp(-510.*pow(abs(v-.117-.033*sin(u*9.-phase)),2.));
  color+=vec3(.74,.93,1.)*(key*(.22+.32*flare)+.29*flare*soft+.31*line*(.25+flare));
  color=mix(color,sky,clamp(.54*fresnel+.43*rim,0.,.98));
  color+=vec3(.63,.9,1.)*rim*(.4+flare);
  float alpha=.25+.12*sheet+.19*broad+.32*key+.35*fresnel+.65*rim+.17*soft+.21*line;
  gl_FragColor=vec4(color,min(.97,alpha)*smoothstep(0.,.065,edge));
}`

interface Scene {
  paint(time: number): void
  release?(): void
}

function makeScene(canvas: HTMLCanvasElement, image: HTMLImageElement): Scene | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    premultipliedAlpha: true,
  })
  if (!gl) return null

  const program = gl.createProgram()
  const mesh = gl.createBuffer()
  const face = gl.createBuffer()
  const tex = gl.createTexture()
  const release = () => {
    gl.deleteTexture(tex)
    gl.deleteBuffer(mesh)
    gl.deleteBuffer(face)
    gl.deleteProgram(program)
  }
  if (!program || !mesh || !face || !tex) {
    release()
    return null
  }

  try {
    const sources = [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const
    for (const [kind, source] of sources) {
      const shader = gl.createShader(kind)
      if (!shader) throw new Error('Unable to allocate a shader')
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      release()
      return null
    }
    gl.useProgram(program)
    const verts: number[] = []
    const triangles: number[] = []
    const nx = 168,
      ny = 38
    for (let j = 0; j <= ny; j++) {
      for (let i = 0; i <= nx; i++) {
        verts.push(i / nx, j / ny)
        if (j < ny && i < nx) {
          const a = j * (nx + 1) + i,
            b = a + nx + 1
          triangles.push(a, a + 1, b, b, b + 1, a + 1)
        }
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, face)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(triangles), gl.STATIC_DRAW)
    const param = gl.getAttribLocation(program, 'param')
    gl.vertexAttribPointer(param, 2, gl.FLOAT, false, 8, 0)
    gl.enableVertexAttribArray(param)

    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    if (gl.getError() !== gl.NO_ERROR) {
      release()
      return null
    }
    const loc = (name: string) => gl.getUniformLocation(program, name)
    const time = loc('phase'),
      sheet = loc('sheet'),
      aspect = loc('aspect')
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const count = triangles.length
    return {
      paint(t) {
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.uniform1f(time, t * 0.54)
        gl.uniform1f(aspect, canvas.width / canvas.height)
        for (let i = 0; i < 2; i++) {
          gl.uniform1f(sheet, i)
          gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0)
        }
      },

      release,
    }
  } catch {
    // A browser may reject an otherwise valid image as a WebGL texture.
    release()
    return null
  }
}

// A second rendering path for displays without a WebGL context.
function makeCanvasScene(canvas: HTMLCanvasElement): Scene | null {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  return {
    paint(t) {
      const w = canvas.width,
        h = canvas.height
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < 2; i++) {
        const phase = t * 0.53 + i * 2.7
        const curve = (x: number) =>
          h *
          (0.55 +
            i * 0.25 +
            x * (1 - x) * 0.53 +
            Math.sin(x * 4.2 - phase) * 0.082 +
            0.037 * Math.cos(x * 7 + phase))
        const p = new Path2D()
        const count = 96
        for (let k = 0; k <= count; k++) p.lineTo((k / count) * w, curve(k / count))
        for (let k = count; k >= 0; k--)
          p.lineTo(
            (k / count) * w,
            curve(k / count) + h * (0.12 + Math.sin((k / count) * 6 + phase) * 0.07),
          )
        p.closePath()
        const x = w * (0.5 + 0.5 * Math.sin(phase * 0.65))
        const grad = ctx.createLinearGradient(x - w * 0.56, 0, x + w * 0.56, h * 0.28)
        for (const [s, c] of [
          [0, '#006fea15'],
          [0.25, '#b3f4ff70'],
          [0.39, '#ffffff12'],
          [0.64, '#0034c623'],
          [0.8, '#b3edff92'],
          [1, '#006cea13'],
        ] as const)
          grad.addColorStop(s, c)
        ctx.fillStyle = grad
        ctx.fill(p)
        ctx.lineWidth = Math.max(1, w / 1250)
        ctx.strokeStyle = '#ecfcffb5'
        ctx.stroke(p)
      }
    },
  }
}

export default function GlassFlow({ src, running }: { src: string; running: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const fallback = useRef<HTMLCanvasElement>(null)
  const clock = useRef<((value: boolean) => void) | null>(null)

  useEffect(() => {
    const main = ref.current
    const alternate = fallback.current
    if (!main || !alternate || main.closest('.liqui-glass__copy')) return

    let scene: Scene | null = null
    let output = main
    let frame = 0
    let last = 0
    let elapsed = 0
    let visible = true
    let active = false

    // LiquiBackdrop crops copies of the scene to the lens in Safari and Firefox.
    // Paint from the master canvas instead of allocating a GL context per control.
    let copies: HTMLCanvasElement[] = []
    const draw = () => {
      if (!scene || !main.width || !main.height) return
      scene.paint(elapsed)
      for (const copy of copies) {
        if (copy.width !== main.width || copy.height !== main.height) {
          copy.width = main.width
          copy.height = main.height
        }
        const ctx = copy.getContext('2d')
        if (!ctx) continue
        ctx.clearRect(0, 0, copy.width, copy.height)
        ctx.drawImage(output, 0, 0)
      }
    }
    const stage = main.closest('.stage')
    const syncCopies = () => {
      if (!stage) return
      const next = Array.from(
        stage.querySelectorAll<HTMLCanvasElement>('.liqui-glass__copy canvas.flow'),
      )
      if (next.length === copies.length && next.every((copy, i) => copy === copies[i])) return
      copies = next
      if (!frame && copies.length) draw()
    }
    const mutations = new MutationObserver(syncCopies)
    if (stage) {
      mutations.observe(stage, { childList: true, subtree: true })
      syncCopies()
    }

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = main
      if (!w || !h) return
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75, Math.sqrt(1_600_000 / (w * h)))
      main.width = Math.round(w * ratio)
      main.height = Math.round(h * ratio)
      if (output !== main) {
        output.width = main.width
        output.height = main.height
      }
      draw()
    }
    const tick = (now: number) => {
      if (!last || now - last >= 1000 / 30 - 1) {
        if (last) elapsed += Math.min(0.2, (now - last) / 1000)
        last = now
        draw()
      }
      frame = requestAnimationFrame(tick)
    }
    const schedule = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      last = 0
      if (scene && visible && active && !document.hidden) frame = requestAnimationFrame(tick)
    }
    clock.current = (value) => {
      active = value
      schedule()
    }
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    })
    intersection.observe(main)
    const sizes = new ResizeObserver(resize)
    sizes.observe(main)
    document.addEventListener('visibilitychange', schedule)

    const image = new Image()
    const mount = (glScene: Scene | null) => {
      scene?.release?.()
      scene = glScene ?? makeCanvasScene(alternate)
      output = glScene ? main : alternate
      main.style.opacity = glScene ? '' : '0'
      alternate.style.display = glScene ? '' : 'block'
      main.dataset.renderer = glScene ? 'webgl' : 'canvas'
      resize()
      schedule()
    }
    let disposed = false
    const init = async () => {
      try {
        await image.decode()
        if (!disposed) mount(makeScene(main, image))
      } catch {
        if (!disposed) mount(null)
      }
    }
    const lost = (event: Event) => {
      event.preventDefault()
      mount(null)
    }
    main.addEventListener('webglcontextlost', lost)
    main.addEventListener('webglcontextrestored', init)
    image.onload = init
    image.onerror = () => mount(null)
    image.src = src

    return () => {
      disposed = true
      image.onload = null
      image.onerror = null
      if (frame) cancelAnimationFrame(frame)
      clock.current = null
      intersection.disconnect()
      sizes.disconnect()
      mutations.disconnect()
      document.removeEventListener('visibilitychange', schedule)
      main.removeEventListener('webglcontextlost', lost)
      main.removeEventListener('webglcontextrestored', init)
      scene?.release?.()
    }
  }, [src])

  // Keep the mesh and its phase when the user pauses and resumes the wallpaper.
  useEffect(() => clock.current?.(running), [src, running])
  return (
    <>
      <canvas ref={ref} className="flow" aria-hidden="true" />
      <canvas ref={fallback} className="fallback-canvas" aria-hidden="true" />
    </>
  )
}
