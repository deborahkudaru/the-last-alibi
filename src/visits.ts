/** Counts visits and how far people get, with GoatCounter. It uses no cookies and keeps no names. */
const COUNTER = 'https://deborahkudaru.goatcounter.com/count'
/** Only the published game is counted, never a copy running on somebody's own computer. */
const LIVE = ['the-last-alibi-u6af.onrender.com', 'deborahkudaru.github.io']

interface GoatCounter {
  count(what: { path: string; title: string; event: true }): void
}
declare global {
  interface Window { goatcounter?: Partial<GoatCounter> }
}

const isLive = () => import.meta.env.PROD && LIVE.includes(location.hostname) && !navigator.webdriver

/** Things that happened before the counter arrived. */
let waiting: [path: string, title: string][] = []
let ready = false

/** Call after the game is on screen, so a slow or blocked counter can never hold it up. */
export function countVisit() {
  if (!isLive()) return
  const script = document.createElement('script')
  script.src = 'https://gc.zgo.at/count.js'
  script.async = true
  script.fetchPriority = 'low'
  script.dataset.goatcounter = COUNTER
  script.addEventListener('load', () => {
    ready = true
    for (const [path, title] of waiting) countEvent(path, title)
    waiting = []
  })
  document.head.append(script)
}

export function countEvent(path: string, title: string) {
  if (!isLive()) return
  if (!ready) return void waiting.push([path, title])
  try {
    window.goatcounter?.count?.({ path, title, event: true })
  } catch {
    // A counter that does not work must never stop the game.
  }
}
