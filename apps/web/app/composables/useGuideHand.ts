// useGuideHand: draws a shape on a sketch pad the way a hand would, a little further each frame, so that a visitor sees
// the network make up its mind before they touch anything. The next line the visitor draws starts a clean sheet. For
// somebody who asked for less motion the shape is simply there.
import { onBeforeUnmount, ref } from 'vue'

import { randomFrom, wholeBelow } from '#shared/labs/random'
import { drawShape, SHAPES } from '#shared/labs/sketch'
import type { Drawing, Shape } from '#shared/labs/sketch'
import { wantsLessMotion } from './useRoutePlan'
import { nextFrame } from './useSketchNetwork'

/** How long the hand takes for one shape, in milliseconds. */
const DRAWING_TIME = 1_100

/** The first `count` points of a drawing, line by line. */
function upTo(drawing: Drawing, count: number): Drawing {
  let left = count
  return drawing.flatMap((line) => {
    const part = line.slice(0, Math.max(0, left))
    left -= line.length
    return part.length > 0 ? [part] : []
  })
}

/** A drawing the visitor and the hand share. `drawnFor` is true while what is on the pad is the hand's. */
export function useGuideHand() {
  const drawing = ref<Drawing>([])
  const drawnFor = ref(false)
  let turn = 0

  /** Draws one of the starter shapes: the one asked for, or any. */
  async function drawOne(shape?: Shape, seed = Date.now()) {
    turn += 1
    const mine = turn
    const random = randomFrom(seed)
    const whole = drawShape(shape ?? SHAPES[wholeBelow(random, SHAPES.length)]!, random)
    const points = whole.flat().length
    drawnFor.value = true
    if (!wantsLessMotion()) {
      const began = performance.now()
      for (;;) {
        const share = (performance.now() - began) / DRAWING_TIME
        if (share >= 1) break
        drawing.value = upTo(whole, Math.max(1, Math.floor(share * points)))
        await nextFrame()
        // The visitor has started to draw, or has asked for another one.
        if (mine !== turn) return
      }
    }
    drawing.value = whole
  }

  /** The visitor draws: the hand stops, and what it drew goes. */
  function takeOver() {
    turn += 1
    drawnFor.value = false
  }

  /** Empties the pad. */
  function clear() {
    takeOver()
    drawing.value = []
  }

  onBeforeUnmount(takeOver)

  return { drawing, drawnFor, drawOne, takeOver, clear }
}
