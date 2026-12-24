import { onScopeDispose, ref, watch } from 'vue'
import { settings, TEXT_SPEEDS } from '../settings'

/** Reveals text letter by letter. `finish` shows the rest at once. */
export function useTypewriter(text: () => string, onLetter?: () => void) {
  const shown = ref('')
  const done = ref(false)
  let timer: ReturnType<typeof setInterval> | undefined

  function finish() {
    clearInterval(timer)
    shown.value = text()
    done.value = true
  }

  watch(
    text,
    (full) => {
      clearInterval(timer)
      shown.value = ''
      done.value = false
      const speed = TEXT_SPEEDS[settings.textSpeed]
      if (!full || speed === 0) return finish()
      let length = 0
      timer = setInterval(() => {
        shown.value = full.slice(0, ++length)
        if (length % 2 === 0 && full[length - 1] !== ' ') onLetter?.()
        if (length >= full.length) finish()
      }, speed)
    },
    { immediate: true },
  )
  onScopeDispose(() => clearInterval(timer))

  return { shown, done, finish }
}
