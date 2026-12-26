// Tests of the Sketch Trainer's network (shared/labs/sketch.ts), above all that its backpropagation is right: every kind
// of slope is compared with one measured by nudging the weight. Then that it learns the starter shapes, and a new one
// from a handful of drawings.
import { describe, expect, it } from 'vitest'

import { findSystemIn } from '#shared/data/datasheets'
import { randomFrom } from '#shared/labs/random'
import { cellsOf, drawShape, examplesFrom, GRID, HIDDEN, look, newNetwork, rightOn, SHAPES, slopesOf, starterExamples, teach, varied } from '#shared/labs/sketch'
import type { Drawing, Lesson } from '#shared/labs/sketch'

/** A five-pointed star in one line, as somebody would draw it. */
const star: Drawing = [Array.from({ length: 6 }, (_, at) => {
  const angle = -Math.PI / 2 + (at * 4 * Math.PI) / 5
  return { x: 0.5 + 0.35 * Math.cos(angle), y: 0.5 + 0.35 * Math.sin(angle) }
})]

describe('the grid', () => {
  it('reads a drawing the same wherever and however big it was drawn', () => {
    const small = star.map(line => line.map(point => ({ x: 0.1 + point.x * 0.3, y: 0.6 + point.y * 0.3 })))
    const [one, other] = [cellsOf(star), cellsOf(small)]

    expect(one).toHaveLength(GRID * GRID)
    for (const [at, cell] of one.entries()) expect(other[at]).toBeCloseTo(cell, 4)
  })

  it('is empty for an empty pad, and holds a single dot', () => {
    expect(cellsOf([]).every(cell => cell === 0)).toBe(true)
    expect(cellsOf([[{ x: 0.5, y: 0.5 }]]).some(cell => cell > 0)).toBe(true)
  })
})

describe('the training', () => {
  it('has the slopes that nudging each weight measures, for all four kinds of weight', () => {
    const network = newNetwork(3)
    const examples = starterExamples(2, 3).filter(example => example.kind < 3)
    const { slopes } = slopesOf(network, examples)
    const parts = [network.first, network.firstBias, network.second, network.secondBias]
    const nudge = 1e-3
    /** Which hidden units answer which drawing. */
    const awake = () => examples.map(example => look(network, example.cells).hidden.map(value => Number(value > 0)).join('')).join(' ')

    for (const [index, part] of parts.entries()) {
      // The steepest weights of each part: there the measurement is far above what 32-bit numbers round away.
      const steepest = [...slopes[index]!.keys()].sort((a, b) => Math.abs(slopes[index]![b]!) - Math.abs(slopes[index]![a]!))
      let compared = 0
      for (const at of steepest) {
        if (compared === Math.min(5, part.length)) break
        const before = part[at]!
        part[at] = before + nudge
        const [above, awakeAbove] = [slopesOf(network, examples).loss, awake()]
        part[at] = before - nudge
        const [below, awakeBelow] = [slopesOf(network, examples).loss, awake()]
        part[at] = before
        // Where the nudge switches a hidden unit on or off the loss has a corner, and no one slope to compare.
        if (awakeAbove !== awakeBelow) continue
        compared += 1
        const measured = (above - below) / (2 * nudge)
        expect(Math.abs(measured - slopes[index]![at]!), `part ${index}, weight ${at}`).toBeLessThan(0.02 * Math.abs(measured) + 1e-3)
      }
      expect(compared, `part ${index}`).toBe(Math.min(5, part.length))
    }
  })

  it('learns the starter shapes and names new drawings of them', () => {
    const network = newNetwork(SHAPES.length)
    const passes = [...teach(network, starterExamples(24, 1))]

    expect(passes).toHaveLength(24)
    expect(passes.at(-1)!.loss).toBeLessThan(passes[0]!.loss / 20)
    expect(rightOn(network, starterExamples(40, 99))).toBeGreaterThanOrEqual(196)
  })

  it('learns a new symbol from five drawings, and still knows the old ones', () => {
    const random = randomFrom(8)
    const lessons: Lesson[] = Array.from({ length: 5 }, () => ({ drawing: varied(star, random), kind: SHAPES.length }))
    const network = newNetwork(SHAPES.length + 1)
    const examples = [...starterExamples(24, 1), ...examplesFrom(lessons, 24, 3)]
    expect([...teach(network, examples)]).toHaveLength(24)

    const more = Array.from({ length: 20 }, () => ({ cells: cellsOf(varied(star, random)), kind: SHAPES.length }))
    expect(rightOn(network, more)).toBeGreaterThanOrEqual(19)
    expect(rightOn(network, starterExamples(20, 7))).toBeGreaterThanOrEqual(97)
  })

  it('makes about as many examples of a new symbol as of a starter, however few drawings there are', () => {
    const lesson = (kind: number): Lesson => ({ drawing: drawShape('circle', randomFrom(kind)), kind })

    expect(examplesFrom([lesson(5)], 24, 1)).toHaveLength(24)
    expect(examplesFrom(Array.from({ length: 5 }, () => lesson(5)), 24, 1)).toHaveLength(25)
    expect(examplesFrom(Array.from({ length: 30 }, () => lesson(5)), 24, 1)).toHaveLength(30)
    expect(examplesFrom([], 24, 1)).toEqual([])
  })
})

describe('the network', () => {
  it('splits its answer into shares that add up to one', () => {
    const { shares, hidden } = look(newNetwork(5), cellsOf(star))

    expect(hidden).toHaveLength(HIDDEN)
    expect(shares.reduce((sum, share) => sum + share, 0)).toBeCloseTo(1, 6)
  })

  it('is as big as the project\'s page says', () => {
    const network = newNetwork(SHAPES.length)
    const weights = network.first.length + network.firstBias.length + network.second.length + network.secondBias.length

    expect(findSystemIn('lb-16', 'en')!.limits.find(fact => fact.label === 'Weights')?.value).toBe(`About ${(Math.round(weights / 100) * 100).toLocaleString('en')}`)
  })
})
