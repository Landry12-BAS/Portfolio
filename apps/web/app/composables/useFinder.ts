// useFinder: the small text model behind "What do you need done?" on the home page. It trains in the visitor's
// browser, once a visit, while the page is idle and one pass at a time, so nothing on the page waits for it. The
// Text Trainer (LB-14) shows the same model being trained and lets the visitor teach it.
import { computed, onMounted, ref, shallowRef } from 'vue'

import { EXAMPLES, LABELS } from '#shared/router/examples'
import { bestOf, emptyModel, featuresOf, measure, sharesOf, TRAINING, trainInSteps, wordsOf } from '#shared/router/model'
import type { RouterModel, Sample } from '#shared/router/model'

/** The trained model, how its training went, and how it did on the sentences held back. */
export interface Finder {
  model: RouterModel
  losses: number[]
  /** How long the training itself took, without the pauses between passes. */
  seconds: number
  sentences: number
  right: number
  total: number
}

/** Lists the sentences of one side of the labelled set, each with its label's place. */
export function samplesFor(side: 'train' | 'test'): Sample[] {
  return LABELS.flatMap((label, row) => EXAMPLES[label][side].map(text => ({ text, label: row })))
}

// One model for the whole visit, shared by every component that asks. Only a browser ever fills it in: the
// server renders the page without a model.
const finder = shallowRef<Finder>()
let training: Promise<void> | undefined

/** Waits for a quiet moment of the page, or a short while where the browser cannot say when that is. */
function quietMoment(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(() => resolve(), { timeout: 300 })
    else setTimeout(resolve, 16)
  })
}

/** Trains the model, one pass in each quiet moment. */
async function train(): Promise<void> {
  const samples = samplesFor('train')
  const model = emptyModel()
  const losses: number[] = []
  const passes = trainInSteps(samples, model, TRAINING)
  let worked = 0
  for (;;) {
    await quietMoment()
    const started = performance.now()
    const pass = passes.next()
    worked += performance.now() - started
    if (pass.done) break
    losses.push(pass.value.loss)
  }
  const { right, total } = measure(model, samplesFor('test'))
  finder.value = { model, losses, seconds: worked / 1000, sentences: samples.length, right, total }
}

/** The finder of this visit, and what it makes of a sentence. Call `start` once the page is on screen. */
export function useFinder() {
  // A component that wakes up late, once it nears the screen, must first match what the server drew, and the server
  // has no model: it sees the trained one only after it is mounted.
  const mounted = ref(false)
  onMounted(() => {
    mounted.value = true
  })

  /** Starts the training, once a visit. */
  function start() {
    training ??= train()
  }

  /** How well each project fits a sentence, in the shelf's order; undefined before the model is ready or for a sentence with no words in it. */
  function sharesFor(text: string): number[] | undefined {
    if (!finder.value || wordsOf(text).length === 0) return undefined
    return sharesOf(finder.value.model, featuresOf(text))
  }

  return { finder: computed(() => (mounted.value ? finder.value : undefined)), start, sharesFor, bestOf }
}
