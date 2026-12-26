// Tests of the Feedback Trainer's reward model (shared/labs/preference.ts): it learns what somebody rewards from their
// choices, guesses the next one, asks about what it is least sure of, and warns when the choices would teach an AI
// to guess or to ramble.
import { describe, expect, it } from 'vitest'

import { chanceOfA, choicesOf, learn, nextPair, noReward, PEOPLE, rank, TRAITS, traitsOf, warningsOf } from '#shared/labs/preference'
import type { Choice, Person } from '#shared/labs/preference'
import { FINAL, PAIR_KEYS, PAIRS } from '#shared/labs/preference-pairs'

const people = Object.keys(PEOPLE) as Person[]

describe('the pairs', () => {
  it('are the fourteen the project\'s page promises, each once, in both languages', () => {
    expect(PAIRS.map(pair => pair.key)).toEqual([...PAIR_KEYS])
    expect(PAIRS).toHaveLength(14)
    for (const pair of PAIRS) {
      for (const text of [pair.question, pair.a.text, pair.b.text]) expect(text.cs, pair.key).not.toBe(text.en)
    }
  })

  it('show every trait on some answer and not on others, so that each can be learned', () => {
    for (const [at, trait] of TRAITS.entries()) {
      expect(PAIRS.some(pair => Math.abs(traitsOf(pair.a)[at]! - traitsOf(pair.b)[at]!) > 0.25), trait).toBe(true)
    }
  })
})

describe('the model', () => {
  it('starts with no opinion: every pair is a coin toss', () => {
    expect(PAIRS.every(pair => chanceOfA(noReward(), pair) === 0.5)).toBe(true)
    expect(learn([])).toEqual(noReward())
  })

  it('moves towards what was chosen from the first choice on', () => {
    const pair = PAIRS.find(item => item.key === 'train')!

    expect(chanceOfA(learn([{ pair, picked: 'b' }]), pair)).toBeLessThan(0.5)
    expect(chanceOfA(learn([{ pair, picked: 'a' }]), pair)).toBeGreaterThan(0.5)
  })

  it.each(people)('works out what somebody %s rewards, and guesses most of their choices before they make them', (person) => {
    const theirs = new Map(choicesOf(person, PAIRS).map(choice => [choice.pair.key, choice.picked]))
    const made: Choice[] = []
    let right = 0
    for (;;) {
      const reward = learn(made)
      const pair = nextPair(PAIRS, made, reward)
      if (!pair) break
      const picked = theirs.get(pair.key)!
      if (made.length >= 3 && (chanceOfA(reward, pair) >= 0.5) === (picked === 'a')) right += 1
      made.push({ pair, picked })
    }

    expect(made).toHaveLength(14)
    // Eleven choices are guessed, the ones it was least sure of first: a coin would get five or six.
    expect(right).toBeGreaterThanOrEqual(8)
  })

  it('asks next about the pair it is least sure of, and never twice', () => {
    const made = choicesOf('careful', PAIRS.slice(0, 5))
    const reward = learn(made)
    const next = nextPair(PAIRS, made, reward)!
    const doubt = (pair: typeof next) => Math.abs(chanceOfA(reward, pair) - 0.5)

    expect(made.some(choice => choice.pair.key === next.key)).toBe(false)
    expect(PAIRS.slice(5).every(pair => doubt(pair) >= doubt(next) - 1e-9)).toBe(true)
    expect(nextPair(PAIRS, choicesOf('careful', PAIRS), reward)).toBeUndefined()
  })
})

describe('what comes out of it', () => {
  it('puts the answers of a new question in the order each person would', () => {
    const first = (person: Person) => rank(learn(choicesOf(person, PAIRS)), FINAL.answers)[0]!.traits

    expect(first('careful')).toEqual(['source'])
    expect(first('hurried')).toEqual(['guess'])
    expect(first('chatty')).toEqual(['warm'])
  })

  it('warns about somebody who rewards guesses and somebody who rewards length, and not about somebody careful', () => {
    expect(warningsOf(learn(choicesOf('careful', PAIRS)))).toEqual([])
    expect(warningsOf(learn(choicesOf('hurried', PAIRS)))).toEqual(['guess'])
    expect(warningsOf(learn(choicesOf('chatty', PAIRS)))).toEqual(['long'])
    expect(warningsOf(noReward())).toEqual([])
  })
})
