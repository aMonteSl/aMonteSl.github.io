'use client'

import { useEffect, useRef } from 'react'
import { whenIdle } from '@/lib/idle'

/** The silk is a soft, slow, low-frequency pattern: 30fps is indistinguishable from 60 and halves the GPU work. */
const FRAME_INTERVAL_MS = 1000 / 30
/** Slack so a 60Hz display (16.7ms frames) renders every second frame instead of every third. */
const FRAME_INTERVAL_SLACK_MS = 2
/** Longest step the shader clock may take; a longer gap (tab switch, hitch) must not jump the pattern. */
const MAX_FRAME_DELTA_S = 0.1
const FADE_IN_MS = 900
/** On touch screens the pattern holds still while the page scrolls, and this long after the last movement */
const SCROLL_REST_MS = 150

const VERTEX_SHADER = `
attribute vec2 position;
varying vec2 vUv;

void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec2 vUv;

uniform float uTime;
uniform vec3 uColor;
uniform float uSpeed;
uniform float uScale;
uniform float uRotation;
uniform float uNoiseIntensity;

const float e = 2.71828182845904523536;

float noise(vec2 texCoord) {
  float G = e;
  vec2 r = (G * sin(G * texCoord));
  return fract(r.x * r.y * (1.0 + texCoord.x));
}

vec2 rotateUvs(vec2 uv, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  mat2 rot = mat2(c, -s, s, c);
  return rot * uv;
}

void main() {
  float rnd = noise(gl_FragCoord.xy);
  vec2 uv = rotateUvs(vUv * uScale, uRotation);
  vec2 tex = uv * uScale;
  float tOffset = uSpeed * uTime;

  tex.y += 0.03 * sin(8.0 * tex.x - tOffset);

  float pattern = 0.6 + 0.4 * sin(5.0 * (tex.x + tex.y +
    cos(3.0 * tex.x + 5.0 * tex.y) + 0.02 * tOffset) +
    sin(20.0 * (tex.x + tex.y - 0.1 * tOffset)));

  vec4 col = vec4(uColor, 1.0) * vec4(pattern) - rnd / 15.0 * uNoiseIntensity;
  col.a = 0.15;
  gl_FragColor = col;
}
`

const hexToNormalizedRGB = (hex: string): [number, number, number] => {
  const value = parseInt(hex.replace('#', ''), 16)
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
}

interface SilkProps {
  speed: number
  scale: number
  color: string
  noiseIntensity: number
  rotation: number
  /** Called when the first frame is painted; never, if the browser cannot run the shader */
  onReady?: () => void
}

type SilkSettings = Omit<SilkProps, 'onReady'>
type SilkRenderer = (time: number) => void

/** Sends the shader to the GPU driver, which compiles it on its own. Asking for the result too early waits for it. */
function compileProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram()
  if (!program) return null

  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return program
}

/** Waits for the compilation without blocking the page, where the browser can tell */
async function compilationEnd(gl: WebGLRenderingContext, program: WebGLProgram) {
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  if (!parallel) return
  while (!gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    await new Promise(requestAnimationFrame)
  }
}

/** Returns a function that paints one frame, or null if the GPU refused the shader. */
function createRenderer(gl: WebGLRenderingContext, program: WebGLProgram, props: SilkSettings): SilkRenderer | null {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  // Two triangles covering the whole canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const uniform = (name: string) => gl.getUniformLocation(program, name)
  gl.uniform1f(uniform('uSpeed'), props.speed)
  gl.uniform1f(uniform('uScale'), props.scale)
  gl.uniform1f(uniform('uRotation'), props.rotation)
  gl.uniform1f(uniform('uNoiseIntensity'), props.noiseIntensity)
  gl.uniform3f(uniform('uColor'), ...hexToNormalizedRGB(props.color))
  const uTime = uniform('uTime')

  // The canvas is composited as premultiplied, so the colour is multiplied by its alpha here.
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0, 0, 0, 0)

  return (time) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1f(uTime, time)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
}

/** Paints the silk inside `container` until the returned function is called */
function startSilk(container: HTMLElement, props: SilkSettings, onReady: () => void): (() => void) | undefined {
  // Created here rather than in the JSX: the context is released on cleanup and a canvas never gets a second one.
  const canvas = document.createElement('canvas')
  canvas.className = 'block h-full w-full'
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'low-power' })
  if (!gl) return

  let render: SilkRenderer | null = null
  let time = 0
  let lastFrame: number | null = null
  let rafId = 0
  let isStopped = false
  let lastScroll = -Infinity

  // Phones have the least power to spare, and nobody sees such a slow pattern move under a moving page
  const holdsOnScroll = window.matchMedia('(pointer: coarse)').matches
  const handleScroll = () => {
    lastScroll = performance.now()
  }
  if (holdsOnScroll) window.addEventListener('scroll', handleScroll, { passive: true })

  // Time advances by real elapsed time, so the motion keeps the same speed at any frame rate.
  const tick = (now: number) => {
    rafId = requestAnimationFrame(tick)
    if (now - lastScroll < SCROLL_REST_MS) {
      lastFrame = now
      return
    }
    const elapsed = lastFrame === null ? 0 : now - lastFrame
    if (lastFrame !== null && elapsed < FRAME_INTERVAL_MS - FRAME_INTERVAL_SLACK_MS) return
    lastFrame = now
    time += 0.1 * Math.min(elapsed / 1000, MAX_FRAME_DELTA_S)
    render?.(time)
  }

  // Resizing clears the canvas, so it is painted again in the same step.
  const resizeObserver = new ResizeObserver(([entry]) => {
    const width = Math.max(1, Math.floor(entry.contentRect.width))
    const height = Math.max(1, Math.floor(entry.contentRect.height))
    if (canvas.width === width && canvas.height === height) return
    canvas.width = width
    canvas.height = height
    render?.(time)
  })

  const prepare = async () => {
    const program = compileProgram(gl)
    if (!program) return
    await compilationEnd(gl, program)
    if (!isStopped && !gl.isContextLost()) render = createRenderer(gl, program, props)
  }

  // The browser may take the context away (GPU reset, too many contexts) and give it back later.
  const handleContextLost = (event: Event) => {
    event.preventDefault()
    render = null
  }
  const handleContextRestored = () => void prepare()

  canvas.addEventListener('webglcontextlost', handleContextLost)
  canvas.addEventListener('webglcontextrestored', handleContextRestored)

  void prepare().then(() => {
    if (!render) return
    container.append(canvas)
    resizeObserver.observe(container)
    rafId = requestAnimationFrame(tick)
    // It dawns instead of popping up in the middle of the entrance
    canvas.animate({ opacity: [0, 1] }, { duration: FADE_IN_MS, easing: 'ease-out' })
    onReady()
  })

  return () => {
    isStopped = true
    cancelAnimationFrame(rafId)
    resizeObserver.disconnect()
    window.removeEventListener('scroll', handleScroll)
    canvas.removeEventListener('webglcontextlost', handleContextLost)
    canvas.removeEventListener('webglcontextrestored', handleContextRestored)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    canvas.remove()
  }
}

/**
 * The silk pattern behind the home page: one full-screen shader, in plain WebGL.
 * It draws at 1 pixel per CSS pixel and ~30fps: a soft, 15%-alpha pattern seen through blurred surfaces gains
 * nothing from retina resolution. requestAnimationFrame stops while the tab is hidden, so nothing is painted then.
 */
export function Silk({ speed, scale, color, noiseIntensity, rotation, onReady }: SilkProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const onReadyRef = useRef(onReady)

  useEffect(() => {
    onReadyRef.current = onReady
  }, [onReady])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // Starting WebGL takes a moment of the main thread: it waits until the page has come in
    let stop: (() => void) | undefined
    const cancelStart = whenIdle(() => {
      stop = startSilk(container, { speed, scale, color, noiseIntensity, rotation }, () => onReadyRef.current?.())
    })

    return () => {
      cancelStart()
      stop?.()
    }
  }, [speed, scale, color, noiseIntensity, rotation])

  return (
    // inset-x-0 rather than 100vw keeps the canvas off the desktop scrollbar. The height stays 100vh (the large
    // viewport on mobile) because a bottom-anchored fixed box follows the toolbars, and every canvas resize
    // reallocates the drawing buffer.
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-x-0 top-0 z-[-1] h-screen"
      aria-hidden="true"
    />
  )
}
