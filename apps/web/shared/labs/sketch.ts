// LB-16 Sketch Trainer: a small neural network that learns a visitor's drawings, written out in full. A drawing is
// centred, scaled and laid on a 16 by 16 grid; the network has one hidden layer of 24 units and an output for each
// kind of drawing. It learns by backpropagation with Adam, in the visitor's browser. The starter drawings are made
// by a program that wobbles, turns and stretches each shape a little, the way a hand does.
import { normal, randomFrom, shuffle } from './random.ts'
import type { Random } from './random.ts'

/** The grid a drawing is laid on, in cells along each side. */
export const GRID = 16
/** How many units the hidden layer has. */
export const HIDDEN = 24

/** A point of a line, from 0 to 1 across and down the drawing area. */
export interface Point {
  x: number
  y: number
}

/** A drawing: its lines, each a run of points. */
export type Drawing = Point[][]

/** A drawing on the grid, with which kind it is. */
export interface Example {
  cells: Float32Array
  kind: number
}

/** The network's weights: from the grid to the hidden layer, and from there to the kinds. */
export interface Network {
  kinds: number
  first: Float32Array
  firstBias: Float32Array
  second: Float32Array
  secondBias: Float32Array
}

/** How one pass over the examples went. */
export interface Pass {
  pass: number
  loss: number
}

/** The shapes the starter drawings come in. */
export const SHAPES = ['circle', 'square', 'triangle', 'cross', 'wave'] as const
/** One of the starter shapes. */
export type Shape = typeof SHAPES[number]

/** How far a point is from the line between two others. */
function distanceToLine(x: number, y: number, from: Point, to: Point): number {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = dx * dx + dy * dy
  const along = length === 0 ? 0 : Math.max(0, Math.min(1, ((x - from.x) * dx + (y - from.y) * dy) / length))
  return Math.hypot(x - from.x - along * dx, y - from.y - along * dy)
}

/** Lays a drawing on the grid: centred and scaled to fill it, so where and how big it was drawn does not matter. */
export function cellsOf(drawing: Drawing): Float32Array {
  const cells = new Float32Array(GRID * GRID)
  const points = drawing.flat()
  if (points.length === 0) return cells
  const left = Math.min(...points.map(point => point.x))
  const top = Math.min(...points.map(point => point.y))
  const width = Math.max(...points.map(point => point.x)) - left
  const height = Math.max(...points.map(point => point.y)) - top
  const size = Math.max(width, height, 0.02)
  const span = GRID - 4
  const lines = drawing.map(line => line.map(point => ({
    x: 2 + ((point.x - left + (size - width) / 2) / size) * span,
    y: 2 + ((point.y - top + (size - height) / 2) / size) * span,
  })))
  for (let row = 0; row < GRID; row += 1) {
    for (let column = 0; column < GRID; column += 1) {
      let nearest = Infinity
      for (const line of lines) {
        for (let at = 0; at < line.length; at += 1) nearest = Math.min(nearest, distanceToLine(column + 0.5, row + 0.5, line[Math.max(0, at - 1)]!, line[at]!))
      }
      cells[row * GRID + column] = Math.max(0, Math.min(1, 1.35 - nearest))
    }
  }
  return cells
}

/** The plain form of each shape, before a hand gets to it. */
function outlineOf(shape: Shape): Drawing {
  const around = (count: number, turn: number) => Array.from({ length: count + 1 }, (_, at) => {
    const angle = turn + (at / count) * 2 * Math.PI
    return { x: 0.5 + 0.35 * Math.cos(angle), y: 0.5 + 0.35 * Math.sin(angle) }
  })
  if (shape === 'circle') return [around(20, 0)]
  if (shape === 'square') return [around(4, Math.PI / 4)]
  if (shape === 'triangle') return [around(3, -Math.PI / 2)]
  if (shape === 'cross') return [[{ x: 0.2, y: 0.2 }, { x: 0.8, y: 0.8 }], [{ x: 0.8, y: 0.2 }, { x: 0.2, y: 0.8 }]]
  return [Array.from({ length: 25 }, (_, at) => ({ x: 0.1 + (at / 24) * 0.8, y: 0.5 + 0.16 * Math.sin((at / 24) * 4 * Math.PI) }))]
}

/** Draws a shape the way a hand would: turned a little, stretched a little, and never quite straight. */
export function drawShape(shape: Shape, random: Random): Drawing {
  const turn = normal(random) * 0.13
  const stretchX = 0.8 + random() * 0.4
  const stretchY = 0.8 + random() * 0.4
  return outlineOf(shape).map((line) => {
    const wobble = 0.012 + random() * 0.018
    const denser = line.flatMap((point, at) => {
      const next = line[at + 1]
      if (!next) return [point]
      const steps = line.length > 10 ? 1 : 6
      return Array.from({ length: steps }, (_, step) => ({ x: point.x + ((next.x - point.x) * step) / steps, y: point.y + ((next.y - point.y) * step) / steps }))
    })
    return denser.map((point) => {
      const x = (point.x - 0.5) * stretchX + normal(random) * wobble
      const y = (point.y - 0.5) * stretchY + normal(random) * wobble
      return { x: 0.5 + x * Math.cos(turn) - y * Math.sin(turn), y: 0.5 + x * Math.sin(turn) + y * Math.cos(turn) }
    })
  })
}

/** Turns, stretches and shifts a visitor's drawing slightly, so that a few drawings teach as much as many. */
export function varied(drawing: Drawing, random: Random): Drawing {
  const turn = normal(random) * 0.1
  const stretch = 0.88 + random() * 0.24
  return drawing.map(line => line.map(point => ({
    x: (point.x - 0.5) * stretch * Math.cos(turn) - (point.y - 0.5) * Math.sin(turn) + 0.5 + normal(random) * 0.006,
    y: (point.x - 0.5) * stretch * Math.sin(turn) + (point.y - 0.5) * Math.cos(turn) + 0.5 + normal(random) * 0.006,
  })))
}

/** Makes starter examples of every shape, `each` of them. The same seed gives the same drawings. */
export function starterExamples(each: number, seed: number): Example[] {
  const random = randomFrom(seed)
  return SHAPES.flatMap((shape, kind) => Array.from({ length: each }, () => ({ cells: cellsOf(drawShape(shape, random)), kind })))
}

/** A drawing a visitor made, and which kind they say it is. */
export interface Lesson {
  drawing: Drawing
  kind: number
}

/** Turns a visitor's few drawings into about `each` examples of every kind they drew: the drawings themselves, and slightly changed copies. */
export function examplesFrom(lessons: readonly Lesson[], each: number, seed: number): Example[] {
  const random = randomFrom(seed)
  return lessons.flatMap(({ drawing, kind }) => {
    const alike = lessons.filter(lesson => lesson.kind === kind).length
    const copies = Math.max(0, Math.ceil(each / alike) - 1)
    return [drawing, ...Array.from({ length: copies }, () => varied(drawing, random))].map(one => ({ cells: cellsOf(one), kind }))
  })
}

/** An untrained network: small random weights, so that no two hidden units start the same. */
export function newNetwork(kinds: number, seed = 16): Network {
  const random = randomFrom(seed)
  const inputs = GRID * GRID
  return {
    kinds,
    first: Float32Array.from({ length: HIDDEN * inputs }, () => normal(random) * Math.sqrt(2 / inputs) * 0.6),
    firstBias: new Float32Array(HIDDEN),
    second: Float32Array.from({ length: kinds * HIDDEN }, () => normal(random) * Math.sqrt(1 / HIDDEN)),
    secondBias: new Float32Array(kinds),
  }
}

/** Runs a drawing through the network: what the hidden units say, and the share each kind gets. */
export function look(network: Network, cells: Float32Array): { hidden: Float32Array, shares: number[] } {
  const inputs = cells.length
  const hidden = new Float32Array(HIDDEN)
  for (let unit = 0; unit < HIDDEN; unit += 1) {
    let sum = network.firstBias[unit]!
    for (let cell = 0; cell < inputs; cell += 1) sum += network.first[unit * inputs + cell]! * cells[cell]!
    hidden[unit] = Math.max(0, sum)
  }
  const scores = Array.from({ length: network.kinds }, (_, kind) => {
    let sum = network.secondBias[kind]!
    for (let unit = 0; unit < HIDDEN; unit += 1) sum += network.second[kind * HIDDEN + unit]! * hidden[unit]!
    return sum
  })
  const highest = Math.max(...scores)
  const raised = scores.map(score => Math.exp(score - highest))
  const total = raised.reduce((sum, value) => sum + value, 0)
  return { hidden, shares: raised.map(value => value / total) }
}

/** The network's weights as one list, in a fixed order, so that slopes and steps line up with them. */
function partsOf(network: Network): Float32Array[] {
  return [network.first, network.firstBias, network.second, network.secondBias]
}

/** How wrong the network is on some examples, and which way every weight should move to be less wrong (backpropagation). */
export function slopesOf(network: Network, examples: readonly Example[]): { loss: number, slopes: Float32Array[] } {
  const slopes = partsOf(network).map(part => new Float32Array(part.length))
  const [first, firstBias, second, secondBias] = slopes as [Float32Array, Float32Array, Float32Array, Float32Array]
  let loss = 0
  for (const { cells, kind } of examples) {
    const { hidden, shares } = look(network, cells)
    loss -= Math.log(Math.max(shares[kind]!, 1e-9)) / examples.length
    const back = new Float32Array(HIDDEN)
    for (let output = 0; output < network.kinds; output += 1) {
      const error = (shares[output]! - (output === kind ? 1 : 0)) / examples.length
      secondBias[output]! += error
      for (let unit = 0; unit < HIDDEN; unit += 1) {
        second[output * HIDDEN + unit]! += error * hidden[unit]!
        back[unit]! += error * network.second[output * HIDDEN + unit]!
      }
    }
    for (let unit = 0; unit < HIDDEN; unit += 1) {
      if (hidden[unit]! <= 0) continue
      firstBias[unit]! += back[unit]!
      for (let cell = 0; cell < cells.length; cell += 1) first[unit * cells.length + cell]! += back[unit]! * cells[cell]!
    }
  }
  return { loss, slopes }
}

/** Trains the network, handing back each pass's loss, so a page can draw it falling. Sixteen examples a step, with Adam. */
export function* teach(network: Network, examples: readonly Example[], settings: { passes?: number, rate?: number, seed?: number } = {}): Generator<Pass, void> {
  const { passes = 24, rate = 0.006, seed = 5 } = settings
  const random = randomFrom(seed)
  const parts = partsOf(network)
  const drift = parts.map(part => new Float32Array(part.length))
  const spread = parts.map(part => new Float32Array(part.length))
  const order = [...examples]
  let step = 0
  for (let pass = 1; pass <= passes; pass += 1) {
    shuffle(order, random)
    let total = 0
    let batches = 0
    for (let from = 0; from < order.length; from += 16) {
      const { loss, slopes } = slopesOf(network, order.slice(from, from + 16))
      step += 1
      total += loss
      batches += 1
      for (const [index, part] of parts.entries()) {
        const slope = slopes[index]!
        for (let at = 0; at < part.length; at += 1) {
          drift[index]![at] = 0.9 * drift[index]![at]! + 0.1 * slope[at]!
          spread[index]![at] = 0.999 * spread[index]![at]! + 0.001 * slope[at]! * slope[at]!
          part[at]! -= (rate * (drift[index]![at]! / (1 - 0.9 ** step))) / (Math.sqrt(spread[index]![at]! / (1 - 0.999 ** step)) + 1e-8)
        }
      }
    }
    yield { pass, loss: total / Math.max(1, batches) }
  }
}

/** How many of some examples the network names correctly. */
export function rightOn(network: Network, examples: readonly Example[]): number {
  return examples.filter(({ cells, kind }) => {
    const { shares } = look(network, cells)
    return shares.indexOf(Math.max(...shares)) === kind
  }).length
}
