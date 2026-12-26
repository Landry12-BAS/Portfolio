// The one source of chance in the browser labs: a small seeded generator, so that a demo, a test and a
// figure made from the same seed always come out the same.

/** A function that gives the next number from 0 up to, but not including, 1. */
export type Random = () => number

/** Makes a random number generator from a seed (mulberry32). */
export function randomFrom(seed: number): Random {
  let state = seed | 0
  return () => {
    state = (state + 0x6D2B79F5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296
  }
}

/** Gives a whole number from 0 up to, but not including, `limit`. */
export function wholeBelow(random: Random, limit: number): number {
  return Math.floor(random() * limit)
}

/** Gives a number from the bell curve with mean 0 and spread 1 (Box and Muller). */
export function normal(random: Random): number {
  const radius = Math.sqrt(-2 * Math.log(1 - random()))
  return radius * Math.cos(2 * Math.PI * random())
}

/** Puts a list in random order, in place, and returns it. */
export function shuffle<T>(items: T[], random: Random): T[] {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const other = wholeBelow(random, index + 1)
    const held = items[index]!
    items[index] = items[other]!
    items[other] = held
  }
  return items
}
