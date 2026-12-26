// useSketchNetwork: the Sketch Trainer's network, trained in the visitor's browser on starter drawings when it is
// first needed, a pass at a time so the page never waits.
import { shallowRef } from 'vue'

import { newNetwork, SHAPES, starterExamples, teach } from '#shared/labs/sketch'
import type { Example, Network } from '#shared/labs/sketch'

/** How many starter drawings of each shape the network learns from. */
export const STARTERS_EACH = 24
/** How many times the network goes over its drawings. */
export const PASSES = 24

/** Waits for the next frame, so that the page can draw. */
export function nextFrame(): Promise<void> {
  return new Promise(resolve => requestAnimationFrame(() => resolve()))
}

/** Makes the starter drawings the network opens on: the same ones for everybody. */
export function starters(): Example[] {
  return starterExamples(STARTERS_EACH, 1)
}

/** A network for one component: `prepare` trains it on the starter drawings, once. */
export function useSketchNetwork() {
  const network = shallowRef<Network>()
  let preparing: Promise<void> | undefined

  /** Trains the opening network, one pass a frame. */
  async function train() {
    const fresh = newNetwork(SHAPES.length)
    const passes = teach(fresh, starters(), { passes: PASSES })
    while (!passes.next().done) await nextFrame()
    network.value = fresh
  }

  /** Trains the opening network the first time it is asked for. */
  function prepare(): Promise<void> {
    preparing ??= train()
    return preparing
  }

  return { network, prepare }
}
