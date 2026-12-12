/**
 * Route loading indicator.
 *
 * The site used to cover itself with a 3-second loader on first paint; that
 * was one cause of the blank-page feeling. This one is different on purpose:
 *  - it never runs on the first load, only between pages,
 *  - it is driven by the router itself, so it appears while the next page's
 *    chunk is actually loading,
 *  - it lives for at most 400ms and never blocks a click or a scroll,
 *  - it does not run inside the dashboard, where navigation is constant.
 */
import { ref } from 'vue'

/** Longest the veil may stay on screen. */
const MAX_VISIBLE = 400
/** Shortest it may stay, so it reads as a beat rather than a flicker. */
const MIN_VISIBLE = 220

const active = ref(false)

let startedAt = 0
let timer = null

export function useRouteLoader() {
  return { active }
}

export function beginRouteLoad() {
  clearTimeout(timer)
  startedAt = performance.now()
  active.value = true
  // Hard ceiling: whatever the navigation does, the veil leaves on time.
  timer = setTimeout(endRouteLoad, MAX_VISIBLE)
}

export function endRouteLoad() {
  if (!active.value) return
  clearTimeout(timer)
  const elapsed = performance.now() - startedAt
  const wait = Math.max(0, MIN_VISIBLE - elapsed)
  timer = setTimeout(() => {
    active.value = false
  }, wait)
}
