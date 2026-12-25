/**
 * Works out a relief map from a flat drawing, so light falls across it as if it were carved.
 * Bright parts stand out, and every shape is rounded towards its edges.
 */
export function makeRelief(image: HTMLImageElement, width: number, height: number, roughness = 0): HTMLCanvasElement {
  const { data } = draw(image, width, height).getImageData(0, 0, width, height)
  const solid = new Float32Array(width * height)
  const detail = new Float32Array(width * height)
  for (let i = 0; i < solid.length; i++) {
    const alpha = data[i * 4 + 3]! / 255
    solid[i] = alpha
    detail[i] = ((data[i * 4]! + data[i * 4 + 1]! + data[i * 4 + 2]!) / 765) * alpha
  }
  const round = blur(solid, width, height, Math.max(2, Math.round(width / 220)))
  const soft = blur(detail, width, height, 1)

  // A small repeatable random generator, for the grain of plaster and wood.
  let seed = 7
  const surface = new Float32Array(solid.length)
  for (let i = 0; i < surface.length; i++) {
    seed = (seed * 16807) % 2147483647
    surface[i] = round[i]! * 1.6 + soft[i]! * 1.5 + (seed / 2147483647) * roughness
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')!
  const out = context.createImageData(width, height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      const left = surface[x > 0 ? i - 1 : i]!
      const right = surface[x < width - 1 ? i + 1 : i]!
      const up = surface[y > 0 ? i - width : i]!
      const down = surface[y < height - 1 ? i + width : i]!
      const dx = left - right
      const dy = down - up // the renderer counts upwards
      const length = Math.hypot(dx, dy, 1)
      out.data[i * 4] = (dx / length) * 127.5 + 127.5
      out.data[i * 4 + 1] = (dy / length) * 127.5 + 127.5
      out.data[i * 4 + 2] = (1 / length) * 127.5 + 127.5
      out.data[i * 4 + 3] = 255
    }
  }
  context.putImageData(out, 0, 0)
  return canvas
}

/** The outline of a drawing in black. It is small on purpose: stretching it back up softens the edge. */
export function makeShadow(image: HTMLImageElement, width: number, height: number): HTMLCanvasElement {
  const context = draw(image, width, height)
  context.globalCompositeOperation = 'source-in'
  context.fillStyle = '#02040a'
  context.fillRect(0, 0, width, height)
  return context.canvas
}

/** The tint that gives a separately painted object the light of the place where it stands. All sizes are shares of the room. */
export function tintAt(room: HTMLImageElement, x: number, y: number, size: number): number {
  const reach = size * 1.1 * room.naturalWidth
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.imageSmoothingQuality = 'high'
  // Shrink in steps, because one big step only looks at a few pixels.
  const small = document.createElement('canvas')
  small.width = small.height = 16
  small.getContext('2d')!.drawImage(room, x * room.naturalWidth - reach / 2, y * room.naturalHeight - reach / 2, reach, reach, 0, 0, 16, 16)
  context.drawImage(small, 0, 0, 1, 1)
  const around = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
  const brightest = Math.max(...around, 1)
  const light = Math.min(1, 0.6 + (brightest / 255) * 0.75)
  const [red, green, blue] = around.map((c) => Math.round(255 * light * (0.72 + 0.28 * (c / brightest))))
  return (red! << 16) | (green! << 8) | blue!
}

function draw(image: HTMLImageElement, width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, 0, 0, width, height)
  return context
}

/** A box blur in two passes, which costs the same at any radius. */
function blur(source: Float32Array, width: number, height: number, radius: number): Float32Array {
  const pass = (from: Float32Array, lines: number, length: number, step: number, stride: number) => {
    const to = new Float32Array(from.length)
    for (let line = 0; line < lines; line++) {
      const start = line * stride
      const at = (i: number) => from[start + Math.min(length - 1, Math.max(0, i)) * step]!
      let sum = 0
      for (let i = -radius; i <= radius; i++) sum += at(i)
      for (let i = 0; i < length; i++) {
        to[start + i * step] = sum / (radius * 2 + 1)
        sum += at(i + radius + 1) - at(i - radius)
      }
    }
    return to
  }
  return pass(pass(source, height, width, 1, width), width, height, width, 1)
}
