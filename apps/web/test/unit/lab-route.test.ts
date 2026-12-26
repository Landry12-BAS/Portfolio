// Tests of the Route Planner's search (shared/labs/route.ts): every stop is visited once, no van is overloaded when the
// crates fit, the search beats what people do without one, and the same day gives the same plan.
import { describe, expect, it } from 'vitest'

import { bestPlan, crates, dayOf, fits, MAP, OPENING_DAY, planAsListed, planByNearest, planKm, roundKm, searchPlan } from '#shared/labs/route'
import type { Fleet, Plan, Stop } from '#shared/labs/route'

/** Every stop a plan visits, sorted. */
const visited = (plan: Plan) => plan.flat().sort((a, b) => a - b)

describe('a made-up day', () => {
  it('is the same for the same seed, fits on the map and never has more stops than names', () => {
    expect(dayOf(4, 12)).toEqual(dayOf(4, 12))
    expect(dayOf(4, 99)).toHaveLength(30)
    expect(new Set(dayOf(4, 30).map(stop => stop.name)).size).toBe(30)
    expect(dayOf(4, 30).every(stop => stop.x > 0 && stop.x < MAP.width && stop.y > 0 && stop.y < MAP.height)).toBe(true)
  })
})

describe('the search', () => {
  const opening = dayOf(OPENING_DAY.seed, OPENING_DAY.stops)

  it('more than halves the opening day\'s list, as the home page shows', () => {
    const listed = planKm(opening, planAsListed(opening, OPENING_DAY.fleet))
    const planned = bestPlan(opening, OPENING_DAY.fleet)

    expect(listed).toBeCloseTo(495.5, 0)
    expect(planned.km).toBeCloseTo(197.7, 0)
    expect(planned.done).toBe(true)
  })

  it.each([1, 2, 3, 4, 5])('visits every stop once, overloads nobody and beats both habits on day %i', (seed) => {
    const stops = dayOf(seed, 20)
    const fleet: Fleet = { vans: 4, capacity: 20 }
    const { plan, km } = bestPlan(stops, fleet, { changes: 60_000 })

    expect(visited(plan)).toEqual([...stops.keys()])
    expect(plan.every(round => crates(stops, round) <= fleet.capacity)).toBe(true)
    expect(km).toBeCloseTo(planKm(stops, plan), 6)
    expect(km).toBeLessThanOrEqual(planKm(stops, planByNearest(stops, fleet)))
    expect(km).toBeLessThan(planKm(stops, planAsListed(stops, fleet)))
  })

  it('finds the shortest round there is on a day small enough to try every order', () => {
    const stops = dayOf(9, 7)
    /** Every order of the stops. */
    const orders = (left: number[]): number[][] => (left.length < 2 ? [left] : left.flatMap((one, at) => orders(left.toSpliced(at, 1)).map(rest => [one, ...rest])))
    const shortest = Math.min(...orders([...stops.keys()]).map(round => roundKm(stops, round)))

    expect(bestPlan(stops, { vans: 1, capacity: 60 }, { changes: 40_000 }).km).toBeCloseTo(shortest, 6)
  })

  it('never hands back a worse plan than the one before, and stops when it says it will', () => {
    const steps = [...searchPlan(opening, OPENING_DAY.fleet, { changes: 20_000, slice: 2_000 })]

    expect(steps).toHaveLength(10)
    expect(steps.every((step, at) => at === 0 || step.km <= steps[at - 1]!.km + 1e-9)).toBe(true)
    expect(steps.filter(step => step.done)).toHaveLength(1)
  })

  it('still visits everybody when the vans are too small, and says they are', () => {
    const fleet: Fleet = { vans: 2, capacity: 10 }

    expect(fits(opening, fleet)).toBe(false)
    for (const plan of [bestPlan(opening, fleet, { changes: 20_000 }).plan, planByNearest(opening, fleet), planAsListed(opening, fleet)]) {
      expect(visited(plan)).toEqual([...opening.keys()])
    }
  })

  it('copes with a day that has nothing in it', () => {
    const nothing: Stop[] = []

    expect(bestPlan(nothing, { vans: 3, capacity: 24 }, { changes: 100 }).km).toBe(0)
  })
})
