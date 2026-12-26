// LB-15 Feedback Trainer: how an AI learns what people like, small enough to see all of it. A visitor picks the
// better of two answers; a reward model (logistic regression on the difference between the two, the idea behind
// reinforcement learning from human feedback) works out which traits they reward. It then guesses the visitor's
// next choice before they make it, asks about the pair it is least sure of, and ranks new answers the way they
// would. It also shows how this goes wrong: reward length, and it will teach an AI to ramble.
import type { PairKey } from './preference-pairs.ts'

/** What an answer can be rewarded for. The first five are marked by hand on each answer; the last is counted. */
export const TRAITS = ['source', 'honest', 'asks', 'warm', 'guess', 'long'] as const
/** One trait of an answer. */
export type Trait = typeof TRAITS[number]

/** An answer in both languages, with the traits it was marked with. */
export interface Answer {
  text: { en: string, cs: string }
  traits: readonly Exclude<Trait, 'long'>[]
}

/** Two answers to one question. */
export interface Pair {
  key: PairKey
  question: { en: string, cs: string }
  a: Answer
  b: Answer
}

/** A visitor's choice between two answers. */
export interface Choice {
  pair: Pair
  picked: 'a' | 'b'
}

/** What the model has learned: how much each trait is worth, in TRAITS order. */
export type Reward = number[]

/** How strongly the model holds back from believing one choice too much. */
const HOLD_BACK = 0.35

/** Counts an answer's words, in English, which both languages share as the measure of length. */
function wordsIn(answer: Answer): number {
  return answer.text.en.split(/\s+/).length
}

/** Turns an answer into numbers: 1 for each trait it has, and its length in tens of words. */
export function traitsOf(answer: Answer): number[] {
  return TRAITS.map(trait => (trait === 'long' ? wordsIn(answer) / 20 : Number(answer.traits.includes(trait))))
}

/** What an answer is worth to somebody with this reward. */
export function worthOf(reward: Reward, answer: Answer): number {
  return traitsOf(answer).reduce((sum, value, trait) => sum + value * reward[trait]!, 0)
}

/** The chance that somebody with this reward picks the first answer of a pair. */
export function chanceOfA(reward: Reward, pair: Pair): number {
  return 1 / (1 + Math.exp(worthOf(reward, pair.b) - worthOf(reward, pair.a)))
}

/** A model that has seen nothing: every trait is worth nothing, and every pair is a coin toss. */
export function noReward(): Reward {
  return TRAITS.map(() => 0)
}

/** Learns a reward from every choice so far, by gradient descent to the bottom: with six numbers that takes a millisecond. */
export function learn(choices: readonly Choice[]): Reward {
  const reward = noReward()
  if (choices.length === 0) return reward
  const seen = choices.map(({ pair, picked }) => {
    const [won, lost] = picked === 'a' ? [traitsOf(pair.a), traitsOf(pair.b)] : [traitsOf(pair.b), traitsOf(pair.a)]
    return won.map((value, trait) => value - lost[trait]!)
  })
  for (let step = 0; step < 600; step += 1) {
    const slope = reward.map(value => HOLD_BACK * value)
    for (const difference of seen) {
      const margin = difference.reduce((sum, value, trait) => sum + value * reward[trait]!, 0)
      const surprise = 1 / (1 + Math.exp(margin))
      for (const [trait, value] of difference.entries()) slope[trait]! -= surprise * value
    }
    for (const [trait, value] of slope.entries()) reward[trait]! -= 0.25 * value
  }
  return reward
}

/** The pair to ask about next: the one the model is least sure of, among those not asked yet. */
export function nextPair(pairs: readonly Pair[], choices: readonly Choice[], reward: Reward): Pair | undefined {
  const asked = new Set(choices.map(choice => choice.pair.key))
  const left = pairs.filter(pair => !asked.has(pair.key))
  return left.reduce<Pair | undefined>((closest, pair) => {
    if (!closest) return pair
    return Math.abs(chanceOfA(reward, pair) - 0.5) < Math.abs(chanceOfA(reward, closest) - 0.5) - 1e-9 ? pair : closest
  }, undefined)
}

/** Three people to play, as what they reward, in TRAITS order: one who checks, one in a hurry, one who wants company. */
export const PEOPLE = {
  careful: [2, 2, 0.6, 0, -2, 0],
  hurried: [-0.4, -0.8, -1, -0.5, 1, -2],
  chatty: [0, -0.2, 0.3, 2.2, 0.2, 1.4],
} as const satisfies Record<string, Reward>
/** One of the people to play. */
export type Person = keyof typeof PEOPLE

/** Chooses in every pair the way one of the three people would. */
export function choicesOf(person: Person, pairs: readonly Pair[]): Choice[] {
  return pairs.map(pair => ({ pair, picked: chanceOfA([...PEOPLE[person]], pair) >= 0.5 ? 'a' : 'b' }))
}

/** Puts answers in the order somebody with this reward would: the best first, ties in the order given. */
export function rank(reward: Reward, answers: readonly Answer[]): Answer[] {
  return [...answers].sort((a, b) => worthOf(reward, b) - worthOf(reward, a))
}

/** What the choices would teach an AI that is worth warning about: rewarding guesses, or length for its own sake. */
export function warningsOf(reward: Reward): ('guess' | 'long')[] {
  const strongest = Math.max(...reward.map(Math.abs))
  return (['guess', 'long'] as const).filter(trait => reward[TRAITS.indexOf(trait)]! > 0.25 && reward[TRAITS.indexOf(trait)]! >= strongest * 0.4)
}
