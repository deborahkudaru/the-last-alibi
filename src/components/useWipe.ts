import { computed, onBeforeUnmount, ref, type ShallowRef } from 'vue'
import { sfx } from '../audio/sound'

/** Close-ups are drawn at this size, then scaled to the screen. */
export const WIDTH = 960
export const HEIGHT = 540
const COLUMNS = 16
const ROWS = 4
/** Nobody should have to hunt for the last corner. */
const ENOUGH = 0.88

interface Wiping {
  /** What has to be uncovered. It is split into cells, so we can tell how much has been. */
  area: { x: number; y: number; w: number; h: number }
  brush: number
  onClear: () => void
}

/** Rubbing something off a picture with a finger or the mouse. */
export function useWipe(canvas: Readonly<ShallowRef<HTMLCanvasElement | null>>, { area, brush, onClear }: Wiping) {
  const wiped = ref(new Set<number>())
  const progress = computed(() => Math.min(1, wiped.value.size / (COLUMNS * ROWS) / ENOUGH))
  const clear = ref(false)
  let last: { x: number; y: number } | null = null
  let lastSound = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  onBeforeUnmount(() => clearTimeout(timer))

  function finish() {
    if (clear.value) return
    clear.value = true
    sfx.hint()
    timer = setTimeout(onClear, 1500)
  }

  const lift = () => { last = null }

  function wipe(event: PointerEvent) {
    if (clear.value || (event.pointerType === 'mouse' && event.buttons === 0)) return lift()
    const element = canvas.value!
    const box = element.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * WIDTH
    const y = ((event.clientY - box.top) / box.height) * HEIGHT
    const from = last ?? { x, y }
    last = { x, y }

    const ctx = element.getContext('2d')!
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineWidth = brush * 2
    ctx.lineCap = 'round'
    ctx.shadowColor = '#000'
    ctx.shadowBlur = 8
    ctx.strokeStyle = 'rgba(0,0,0,.85)'
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(x + 0.01, y)
    ctx.stroke()

    if (performance.now() - lastSound > 90) {
      lastSound = performance.now()
      sfx.wipe()
    }

    // Check along the whole stroke, because a fast swipe skips many pixels between events.
    const steps = Math.ceil(Math.hypot(x - from.x, y - from.y) / 15) + 1
    const next = new Set(wiped.value)
    for (let cell = 0; cell < COLUMNS * ROWS; cell++) {
      const cx = area.x + ((cell % COLUMNS) + 0.5) * (area.w / COLUMNS)
      const cy = area.y + (Math.floor(cell / COLUMNS) + 0.5) * (area.h / ROWS)
      for (let i = 0; i <= steps; i++) {
        const t = i / steps
        if (Math.hypot(from.x + (x - from.x) * t - cx, from.y + (y - from.y) * t - cy) < brush) {
          next.add(cell)
          break
        }
      }
    }
    wiped.value = next
    if (progress.value >= 1) finish()
  }

  return { progress, clear, finish, wipe, lift }
}
