import { computed, ref } from 'vue'
import { settings } from './settings'

/** Turning the screen for the player. Browsers only allow it in full screen, and some phones never do. */
type Lockable = ScreenOrientation & { lock?: (to: 'landscape') => Promise<void> }

const phone = window.matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 640
const tall = window.matchMedia('(orientation: portrait)')
const upright = ref(tall.matches)
tall.addEventListener('change', () => (upright.value = tall.matches))

const turning = ref(false)
export const isPhone = phone
export const canTurn = ref(phone && document.fullscreenEnabled === true && typeof (screen.orientation as Lockable | undefined)?.lock === 'function')
/** The phone is upright and has to be turned by hand. */
export const mustTurn = computed(() => phone && settings.sideways && upright.value && !turning.value)

/** Has to be called from a tap, or the browser refuses. */
export async function turnSideways() {
  if (!settings.sideways || !canTurn.value || turning.value) return
  turning.value = true
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
    await (screen.orientation as Lockable).lock!('landscape')
    // The screen takes a moment to come round.
    await new Promise((resolve) => setTimeout(resolve, 500))
  } catch {
    canTurn.value = false
    void turnBack()
  }
  turning.value = false
}

/** Leaving full screen also lets go of the screen's direction. */
export async function turnBack() {
  if (document.fullscreenElement) await document.exitFullscreen().catch(() => {})
}
