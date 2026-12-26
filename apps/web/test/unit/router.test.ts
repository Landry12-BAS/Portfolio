// Tests of the text model behind the field on the home page and in the Text Trainer (shared/router): its sentences do
// not leak from the test into the training, its score is the one the project's page states, the same sentences give
// the same model, and one taught sentence changes it.
import { describe, expect, it } from 'vitest'

import { ON_SITE } from '#shared/data/shelf'
import { findSystemIn } from '#shared/data/datasheets'
import { EXAMPLES, LABELS } from '#shared/router/examples'
import { bestOf, emptyModel, featuresOf, guessOf, measure, pushesOf, sharesOf, trainInSteps, wordsOf } from '#shared/router/model'
import type { Epoch, RouterModel, Sample } from '#shared/router/model'

/** The labelled sentences of one side. */
function samples(side: 'train' | 'test'): Sample[] {
  return LABELS.flatMap((label, row) => EXAMPLES[label][side].map(text => ({ text, label: row })))
}

/** Trains a model on some sentences and hands back its passes too. */
function trainOn(sentences: readonly Sample[]): { model: RouterModel, passes: Epoch[] } {
  const model = emptyModel()
  return { passes: [...trainInSteps(sentences, model)], model }
}

const train = samples('train')
const test = samples('test')
const { model, passes } = trainOn(train)

describe('the sentences', () => {
  it('are labelled with the ten projects on the shelf, in its order', () => {
    expect([...LABELS]).toEqual([...ON_SITE])
  })

  it('are the same number for every project, and as many as the project\'s page says', () => {
    for (const label of LABELS) expect([EXAMPLES[label].train.length, EXAMPLES[label].test.length], label).toEqual([66, 8])
    const facts = findSystemIn('lb-14', 'en')!.limits
    expect(facts.find(fact => fact.label === 'Training sentences')?.value).toBe(String(train.length))
    expect(facts.find(fact => fact.label === 'Test sentences')?.value).toBe(String(test.length))
  })

  it('never repeat, and no test sentence is a training sentence in other clothes', () => {
    const plain = (sample: Sample) => wordsOf(sample.text).sort().join(' ')
    const trained = new Set(train.map(plain))

    expect(trained.size).toBe(train.length)
    expect(test.filter(sample => trained.has(plain(sample)))).toEqual([])
  })
})

describe('the model', () => {
  it('scores what the project\'s page says it scores, on the sentences it never read', () => {
    const { right, total } = measure(model, test)

    expect([right, total]).toEqual([63, 80])
    for (const locale of ['en', 'cs'] as const) {
      const sheet = findSystemIn('lb-14', locale)!
      expect(sheet.limits.some(fact => fact.value.startsWith('63 '))).toBe(true)
      expect(sheet.highlights.some(line => line.includes('63') && line.includes('17'))).toBe(true)
    }
  })

  it('gets less wrong as it learns, and the same sentences always give the same model', () => {
    expect(passes).toHaveLength(40)
    expect(passes.at(-1)!.loss).toBeLessThan(passes[0]!.loss / 5)
    expect(trainOn(train).model.weights).toEqual(model.weights)
  })

  it('gives shares that add up to one, and the same answer with and without accents', () => {
    const shares = sharesOf(model, featuresOf('naše dodávka jezdí moc daleko'))

    expect(shares.reduce((sum, share) => sum + share, 0)).toBeCloseTo(1, 6)
    expect(sharesOf(model, featuresOf('NASE DODAVKA JEZDI MOC DALEKO'))).toEqual(shares)
  })

  it('says nothing stands out instead of picking the best of ten bad fits', () => {
    expect(bestOf(LABELS.map(() => 0.1))).toBeUndefined()
    expect(bestOf(sharesOf(model, featuresOf('our van drives too far')))?.label).toBe('lb-11')
  })

  it('explains a guess: the words that spoke for it, and the sentence in one piece', () => {
    const sentence = 'Our van drives too far!'
    const pushes = pushesOf(model, sentence, guessOf(model, sentence))

    expect(pushes.map(part => part.text).join('')).toBe(sentence)
    expect(pushes.find(part => part.text === 'van')?.push).toBe(1)
    expect(pushes.find(part => part.text === 'Our')?.push).toBe(0)
  })

  it('learns one sentence it is taught, and one like it, without forgetting the rest', () => {
    const row = LABELS.indexOf('lb-12')
    const taught = trainOn([...train, { text: 'the sourdough starter died on Sunday', label: row }]).model

    expect(guessOf(model, 'my sourdough starter is dead')).not.toBe(row)
    expect(guessOf(taught, 'my sourdough starter is dead')).toBe(row)
    expect(measure(taught, test).right).toBeGreaterThanOrEqual(62)
  })
})
