// useRoutePlan: runs LB-11's search a slice in each frame, so that the map shows the rounds untangling and the page
// stays responsive. For a visitor who asked for less motion it works in slices too, and shows only the finished plan.
import { computed, onBeforeUnmount, shallowRef } from 'vue'

import { planAsListed, planKm, searchPlan } from '#shared/labs/route'
import type { Fleet, Plan, Progress, Stop } from '#shared/labs/route'

/** How long a frame may search when nothing is drawn in between, in milliseconds: half a frame, so a press is still answered. */
const QUIET_FRAME_MS = 8

/** Tells whether the visitor asked their system for less motion. */
export function wantsLessMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Plans the rounds of a day. `day` gives the deliveries and the vans when a search starts, so a changed day needs only a new `plan()`. */
export function useRoutePlan(day: () => { stops: readonly Stop[], fleet: Fleet }) {
  const progress = shallowRef<Progress>()
  const running = shallowRef(false)
  let frame = 0

  const listed = computed<Plan>(() => planAsListed(day().stops, day().fleet))
  const listedKm = computed(() => planKm(day().stops, listed.value))

  /** Stops a search that is still running. */
  function stop() {
    cancelAnimationFrame(frame)
    running.value = false
  }

  /** Goes back to the order the deliveries were written down in. */
  function reset() {
    stop()
    progress.value = undefined
  }

  /** Starts the search from the listed order. */
  function plan() {
    reset()
    // Plain copies: the search reads every delivery about a million times, and reading them through Vue's reactive
    // proxies would make it several times slower.
    const stops = day().stops.map(stop => ({ ...stop }))
    const fleet = { ...day().fleet }
    if (stops.length === 0) return
    const search = searchPlan(stops, fleet)
    const quiet = wantsLessMotion()
    /** Runs the next slice and draws what it found, or as many as fit in the frame when only the end is to be drawn. */
    const advance = () => {
      const until = performance.now() + QUIET_FRAME_MS
      let step = search.next()
      while (quiet && !step.done && !step.value.done && performance.now() < until) step = search.next()
      if (step.done) return
      if (!quiet || step.value.done) progress.value = step.value
      if (step.value.done) running.value = false
      else frame = requestAnimationFrame(advance)
    }
    running.value = true
    frame = requestAnimationFrame(advance)
  }

  onBeforeUnmount(stop)

  return { progress, listed, listedKm, running, plan, reset }
}
