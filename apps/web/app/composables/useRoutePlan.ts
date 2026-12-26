// useRoutePlan: runs LB-11's search a slice in each frame, so that the map shows the rounds untangling and the page
// stays responsive. A visitor who asked for less motion gets the finished plan at once.
import { computed, onBeforeUnmount, shallowRef } from 'vue'

import { planAsListed, planKm, searchPlan } from '#shared/labs/route'
import type { Fleet, Plan, Progress, Stop } from '#shared/labs/route'

/** How many slices of the search one frame runs: the whole search takes about a second and a half on the screen. */
const SLICES_A_FRAME = 1

/** Tells whether the visitor asked their system for less motion. */
export function wantsLessMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Plans the rounds of a day. `day` gives the deliveries and the vans when a search starts, so a changed day needs only a new `plan()`. */
export function useRoutePlan(day: () => { stops: readonly Stop[], fleet: Fleet }) {
  const progress = shallowRef<Progress>()
  let frame = 0

  const listed = computed<Plan>(() => planAsListed(day().stops, day().fleet))
  const listedKm = computed(() => planKm(day().stops, listed.value))
  const running = computed(() => progress.value !== undefined && !progress.value.done)

  /** Stops a search that is still running. */
  function stop() {
    cancelAnimationFrame(frame)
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
    if (wantsLessMotion()) {
      for (const step of search) progress.value = step
      return
    }
    /** Runs the next slices and draws what they found. */
    const advance = () => {
      for (let slice = 0; slice < SLICES_A_FRAME; slice += 1) {
        const step = search.next()
        if (step.done) return
        progress.value = step.value
      }
      frame = requestAnimationFrame(advance)
    }
    frame = requestAnimationFrame(advance)
  }

  onBeforeUnmount(stop)

  return { progress, listed, listedKm, running, plan, reset }
}
