// The site's router: a small text classifier that reads a sentence and says how well each of the ten projects
// fits it. It is softmax regression over hashed pieces of words, written out here in full so that it can be
// read, run and trained again in a visitor's browser: no library, no request, nothing leaves the page.
//
// Words are lower-cased and stripped of their accents, so "smlouva" and "smlouvě" share most of their pieces,
// then cut into runs of three to five letters with their edges marked, plus the whole word. Each piece is
// hashed into one of 2,048 columns. Training is plain stochastic gradient descent with a fixed shuffle, so the
// same sentences always give the same model.
import { randomFrom, shuffle } from '../labs/random.ts'
import { LABELS } from './examples.ts'
import type { RouterLabel } from './examples.ts'

/** How many columns the pieces of words are hashed into. */
export const COLUMNS = 2_048

/** How the published model is trained, and what the training page starts from. */
export const TRAINING = { epochs: 40, rate: 0.9, decay: 0.0004, seed: 7 } as const

/** A sentence as the model sees it: which columns it touches, and how strongly. */
export interface Features {
  columns: number[]
  weights: number[]
}

/** The model: a weight for each system and column, row by row, and a bias for each system. */
export interface RouterModel {
  weights: Float32Array
  bias: Float32Array
}

/** A sentence with the system it belongs to, as a row number in LABELS. */
export interface Sample {
  text: string
  label: number
}

/** What one pass over the sentences cost: the average loss, lower is better. */
export interface Epoch {
  epoch: number
  loss: number
}

/** Words too common to say anything about a system, in both languages, after accents are gone. */
const STOPWORDS = new Set(('a an the and or of to in on at for from with is are was were be it its this that i we you my our your me us do does did can '
  + 'have has had not no if so as by se si v z s k na do od za po pro je jsou jsem jsme co ze a i o u to ten ta mi me nam nas nase').split(' '))

/** Hashes a piece of a word into a column (FNV-1a, 32 bits). */
function columnOf(piece: string): number {
  let hash = 0x811C9DC5
  for (let index = 0; index < piece.length; index += 1) {
    hash ^= piece.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0) % COLUMNS
}

/** Splits a sentence into plain words: lower case, no accents, letters and digits only, the common ones left out. */
export function wordsOf(text: string): string[] {
  const plain = text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  return (plain.match(/[a-z0-9]+/g) ?? []).filter(word => !STOPWORDS.has(word))
}

/** Cuts a word into its pieces, each with its column and weight: the whole word counts more than a part of it. */
function piecesOf(word: string): [column: number, weight: number][] {
  const pieces: [number, number][] = [[columnOf(`=${word}`), 1.6]]
  const edged = `<${word}>`
  for (const size of [3, 4, 5]) {
    for (let start = 0; start + size <= edged.length; start += 1) pieces.push([columnOf(edged.slice(start, start + size)), size === 5 ? 0.8 : 0.6])
  }
  return pieces
}

/** Turns a sentence into features: its words and their pieces, scaled so that long and short sentences weigh the same. */
export function featuresOf(text: string): Features {
  const counts = new Map<number, number>()
  for (const [column, weight] of wordsOf(text).flatMap(piecesOf)) counts.set(column, (counts.get(column) ?? 0) + weight)
  const length = Math.sqrt([...counts.values()].reduce((sum, count) => sum + count * count, 0)) || 1
  return { columns: [...counts.keys()], weights: [...counts.values()].map(count => count / length) }
}

/** An untrained model: every system fits every sentence equally. */
export function emptyModel(): RouterModel {
  return { weights: new Float32Array(LABELS.length * COLUMNS), bias: new Float32Array(LABELS.length) }
}

/** How well each system fits a sentence, as shares that add up to 1, in LABELS order. */
export function sharesOf(model: RouterModel, features: Features): number[] {
  const scores = LABELS.map((_, row) => {
    let score = model.bias[row]!
    for (let index = 0; index < features.columns.length; index += 1) {
      score += model.weights[row * COLUMNS + features.columns[index]!]! * features.weights[index]!
    }
    return score
  })
  const highest = Math.max(...scores)
  const raised = scores.map(score => Math.exp(score - highest))
  const total = raised.reduce((sum, value) => sum + value, 0)
  return raised.map(value => value / total)
}

/** Trains a model one pass at a time, handing back each pass's loss, so a page can draw the curve as it falls. */
export function* trainInSteps(samples: readonly Sample[], model: RouterModel, settings: { epochs: number, rate: number, decay: number, seed: number } = TRAINING): Generator<Epoch, void> {
  const random = randomFrom(settings.seed)
  const seen = samples.map(sample => ({ features: featuresOf(sample.text), label: sample.label }))
  const order = seen.map((_, index) => index)
  for (let epoch = 1; epoch <= settings.epochs; epoch += 1) {
    shuffle(order, random)
    // The step shrinks as training goes on: big corrections first, fine ones last.
    const rate = settings.rate / (1 + 0.06 * (epoch - 1))
    let loss = 0
    for (const index of order) {
      const { features, label } = seen[index]!
      const shares = sharesOf(model, features)
      loss -= Math.log(Math.max(shares[label]!, 1e-12))
      for (let row = 0; row < LABELS.length; row += 1) {
        const error = shares[row]! - (row === label ? 1 : 0)
        model.bias[row]! -= rate * 0.1 * error
        for (let at = 0; at < features.columns.length; at += 1) {
          const cell = row * COLUMNS + features.columns[at]!
          model.weights[cell]! -= rate * (error * features.weights[at]! + settings.decay * model.weights[cell]!)
        }
      }
    }
    yield { epoch, loss: loss / seen.length }
  }
}

/** The system that fits best, and how surely: `undefined` when no system stands out, so the page says so instead of guessing. */
export function bestOf(shares: readonly number[]): { label: RouterLabel, row: number, share: number } | undefined {
  const share = Math.max(...shares)
  const row = shares.indexOf(share)
  const label = LABELS[row]
  // Ten equal systems would each get 0.1: under three tenths, the winner is a guess.
  return label !== undefined && share >= 0.3 ? { label, row, share } : undefined
}

/** The system a model would pick for a sentence, as a row number in LABELS, however unsure it is. */
export function guessOf(model: RouterModel, text: string): number {
  const shares = sharesOf(model, featuresOf(text))
  return shares.indexOf(Math.max(...shares))
}

/** A stretch of a sentence, and how hard it pushed the model towards one system: 1 for the hardest push, 0 for none. */
export interface Push {
  text: string
  push: number
}

/** Explains a guess: cuts the sentence into words and the rest, and says how much each word spoke for one system rather than the others. */
export function pushesOf(model: RouterModel, text: string, row: number): Push[] {
  const cut = text.match(/[\p{L}\p{N}\p{M}]+|[^\p{L}\p{N}\p{M}]+/gu) ?? []
  const pushes = cut.map(part => wordsOf(part).flatMap(piecesOf).reduce((sum, [column, weight]) => {
    const everyone = LABELS.reduce((total, _, other) => total + model.weights[other * COLUMNS + column]!, 0) / LABELS.length
    return sum + weight * (model.weights[row * COLUMNS + column]! - everyone)
  }, 0))
  const hardest = Math.max(...pushes, 1e-9)
  return cut.map((part, at) => ({ text: part, push: Math.max(0, pushes[at]! / hardest) }))
}

/** How a model does on sentences it has not seen: how many it got right, and which it took for which. */
export function measure(model: RouterModel, samples: readonly Sample[]): { right: number, total: number, confusion: number[][] } {
  const confusion = LABELS.map(() => LABELS.map(() => 0))
  let right = 0
  for (const sample of samples) {
    const guess = guessOf(model, sample.text)
    confusion[sample.label]![guess]! += 1
    if (guess === sample.label) right += 1
  }
  return { right, total: samples.length, confusion }
}
