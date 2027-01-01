import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  image: string
  /** Grayscale map with the same framing: black is flat, white is closest */
  depth: string
  width: number
  height: number
  className?: string
}

const vertexShader = `#version 300 es
in vec2 position;
out vec2 uv;
void main() {
  uv = vec2(position.x, 1.0 - position.y);
  gl_Position = vec4(position * 2.0 - 1.0, 0.0, 1.0);
}`

// Close parts move more than flat ones, so the face turns while the outline
// stays. The slope of the depth map also catches a little light.
const fragmentShader = `#version 300 es
precision highp float;
uniform sampler2D image;
uniform sampler2D depth;
uniform vec2 look;
in vec2 uv;
out vec4 color;
void main() {
  vec2 base = uv;
  base.x -= look.x * 0.03 * (1.0 - uv.y);
  vec2 p = base;
  for (int i = 0; i < 8; i++) {
    p = base - look * vec2(0.075, 0.04) * texture(depth, p).r;
  }
  color = texture(image, p);
  vec2 e = vec2(0.02, 0.0);
  vec2 slope = vec2(
    texture(depth, p - e.xy).r - texture(depth, p + e.xy).r,
    texture(depth, p - e.yx).r - texture(depth, p + e.yx).r
  );
  color.rgb = min(color.rgb * (1.0 + 0.35 * dot(slope, look)), color.a);
}`

async function loadImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

function createScene(
  gl: WebGL2RenderingContext,
  image: HTMLImageElement,
  depth: HTMLImageElement,
) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
    gl.STATIC_DRAW,
  )
  const position = gl.getAttribLocation(program, 'position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  for (const [unit, name, source] of [
    [0, 'image', image],
    [1, 'depth', depth],
  ] as const) {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    )
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.uniform1i(gl.getUniformLocation(program, name), unit)
  }

  return gl.getUniformLocation(program, 'look')
}

const isPasswordField = (element: Element | null) =>
  element instanceof HTMLInputElement &&
  element.autocomplete.endsWith('-password')

const clamp = (value: number) => Math.max(-1, Math.min(1, value))

/**
 * The mascot turns toward the pointer or the focused field. The plain image stays when WebGL is
 * missing or the user prefers reduced motion.
 */
export function Mascot3D({ image, depth, width, height, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const controller = new AbortController()
    const { signal } = controller
    let frame = 0

    async function start(canvas: HTMLCanvasElement) {
      const [picture, map] = await Promise.all([
        loadImage(image),
        loadImage(depth),
      ])
      const gl = signal.aborted ? null : canvas.getContext('webgl2')
      const lookUniform = gl && createScene(gl, picture, map)
      if (!gl || !lookUniform) return

      // Starts looking aside, then turns to the user
      const look = { x: -1, y: 0.3 }
      const velocity = { x: 0, y: 0 }
      const target = { x: 0, y: 0 }
      let last = 0

      function draw(now: number) {
        // A spring without overshoot: it can change direction at any moment
        const dt = Math.min((now - last) / 1000, 1 / 30)
        last = now
        for (const axis of ['x', 'y'] as const) {
          const pull = (target[axis] - look[axis]) * 64
          velocity[axis] += (pull - velocity[axis] * 16) * dt
          look[axis] += velocity[axis] * dt
        }
        gl!.viewport(0, 0, canvas.width, canvas.height)
        gl!.uniform2f(lookUniform, look.x, look.y)
        gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)

        const moving =
          Math.abs(target.x - look.x) + Math.abs(target.y - look.y) > 0.002 ||
          Math.abs(velocity.x) + Math.abs(velocity.y) > 0.002
        frame = moving ? requestAnimationFrame(draw) : 0
      }

      function wake() {
        if (frame) return
        last = performance.now()
        frame = requestAnimationFrame(draw)
      }

      const observer = new ResizeObserver(() => {
        canvas.width = Math.round(canvas.clientWidth * devicePixelRatio)
        canvas.height = Math.round(canvas.clientHeight * devicePixelRatio)
        wake()
      })
      observer.observe(canvas)
      signal.addEventListener('abort', () => observer.disconnect())

      function lookAt(clientX: number, clientY: number) {
        const box = canvas.getBoundingClientRect()
        const x = clientX - (box.left + box.width / 2)
        const y = clientY - (box.top + box.height / 3)
        target.x = clamp(x / (innerWidth / 2))
        target.y = clamp(y / (innerHeight / 2))
        wake()
      }

      window.addEventListener(
        'pointermove',
        (event) => {
          // Moving the mouse must not make Sura peek at a password
          if (isPasswordField(document.activeElement)) return
          lookAt(event.clientX, event.clientY)
        },
        { signal },
      )
      // Looks at the field in use, and politely away from passwords
      document.addEventListener(
        'focusin',
        ({ target: field }) => {
          if (!(field instanceof HTMLInputElement)) return
          const box = field.getBoundingClientRect()
          lookAt(box.left + box.width / 2, box.top + box.height / 2)
          if (isPasswordField(field)) {
            target.x = -Math.sign(target.x)
            target.y = -0.4
          }
        },
        { signal },
      )
      document.documentElement.addEventListener(
        'pointerleave',
        () => {
          if (isPasswordField(document.activeElement)) return
          target.x = 0
          target.y = 0
          wake()
        },
        { signal },
      )
      // The browser can take the graphics memory back, for example from a phone
      // app in the background. Then the plain image comes back
      canvas.addEventListener(
        'webglcontextlost',
        () => {
          controller.abort()
          cancelAnimationFrame(frame)
          setReady(false)
        },
        { signal },
      )
      setReady(true)
    }

    // On any failure the plain image simply stays
    start(canvas).catch(() => undefined)

    return () => {
      controller.abort()
      cancelAnimationFrame(frame)
    }
  }, [image, depth])

  return (
    <div className={cn('relative', className)}>
      <img
        src={image}
        alt=""
        width={width}
        height={height}
        className={cn('size-full', ready && 'invisible')}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn('absolute inset-0 size-full', !ready && 'invisible')}
      />
    </div>
  )
}
