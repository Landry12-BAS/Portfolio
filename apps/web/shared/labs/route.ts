// LB-11 Route Planner: which van goes where, and in what order. Given a day's deliveries, a number of vans and
// how much each can carry, it looks for the shortest set of rounds by simulated annealing: it keeps trying
// small changes (move a stop, swap two, turn part of a round around), always keeps one that helps, and early on
// sometimes keeps one that does not, which is how it climbs out of a merely good plan. It runs in the
// visitor's browser, a slice at a time, so the map can show the plan as it improves.
import { randomFrom, wholeBelow } from './random.ts'
import type { Random } from './random.ts'

/** A place to deliver to, in kilometres from the map's top left corner, and how many crates it takes. */
export interface Stop {
  name: string
  x: number
  y: number
  crates: number
}

/** The vans of the day: how many there are and how many crates each can carry. */
export interface Fleet {
  vans: number
  capacity: number
}

/** A plan: for each van, the stops it visits, in order, as places in the day's list. */
export type Plan = number[][]

/** How the search stands: the best plan so far, its length, and how many changes it has tried. */
export interface Progress {
  plan: Plan
  km: number
  tried: number
  done: boolean
}

/** The map's size in kilometres. */
export const MAP = { width: 60, height: 36 } as const

/** Where every round starts and ends. */
export const DEPOT = { x: 27, y: 17 } as const

/** What a crate over a van's capacity costs in the search, in kilometres: far more than any detour could save. */
const OVERLOAD_KM = 60

/** Names for the day's customers: made up, like the town. */
const NAMES = [
  'Café Lumen', 'Hotel Orlice', 'Bistro Kolo', 'The Reading Room', 'Bakery Zrno', 'Office Nord', 'Kavárna Most', 'Deli Rosso',
  'Library Café', 'Hostel Tramway', 'Gym Atlas', 'Studio Koruna', 'Market Hall', 'Cinema Oko', 'Tea House Lípa', 'Garage Coffee',
  'School Canteen', 'Clinic West', 'Pension Vista', 'Bookshop Page', 'Roof Garden', 'Coworking Hub', 'Pizzeria Forno', 'Ice Rink Bar',
  'Museum Shop', 'Farm Store', 'Riverside Kiosk', 'Theatre Bar', 'Print House', 'Harbour Café',
] as const

/** The day the demo opens on, and the one the home page plans: eighteen deliveries for three vans, spread over the whole map. */
export const OPENING_DAY = { seed: 259, stops: 18, fleet: { vans: 3, capacity: 24 } } as const

/** Makes up a day of deliveries. The same seed gives the same day. */
export function dayOf(seed: number, count: number): Stop[] {
  const random = randomFrom(seed)
  return Array.from({ length: Math.min(count, NAMES.length) }, (_, index) => ({
    name: NAMES[index]!,
    x: Math.round((3 + random() * (MAP.width - 6)) * 10) / 10,
    y: Math.round((3 + random() * (MAP.height - 6)) * 10) / 10,
    crates: 1 + wholeBelow(random, 5),
  }))
}

/** The straight-line distance between two places, in kilometres. */
function distance(from: { x: number, y: number }, to: { x: number, y: number }): number {
  return Math.hypot(from.x - to.x, from.y - to.y)
}

/** How far one van drives: from the depot through its stops and back. */
export function roundKm(stops: readonly Stop[], round: readonly number[]): number {
  if (round.length === 0) return 0
  let km = distance(DEPOT, stops[round[0]!]!) + distance(stops[round.at(-1)!]!, DEPOT)
  for (let at = 1; at < round.length; at += 1) km += distance(stops[round[at - 1]!]!, stops[round[at]!]!)
  return km
}

/** How far all the vans drive together. */
export function planKm(stops: readonly Stop[], plan: Plan): number {
  return plan.reduce((sum, round) => sum + roundKm(stops, round), 0)
}

/** How many crates a van carries on its round. */
export function crates(stops: readonly Stop[], round: readonly number[]): number {
  return round.reduce((sum, stop) => sum + stops[stop]!.crates, 0)
}

/** Tells whether the vans can carry the day's crates at all. */
export function fits(stops: readonly Stop[], fleet: Fleet): boolean {
  return stops.reduce((sum, stop) => sum + stop.crates, 0) <= fleet.vans * fleet.capacity
}

/** The plan a list gives if nobody plans: each delivery goes to the first van with room, in the order it was written down. */
export function planAsListed(stops: readonly Stop[], fleet: Fleet): Plan {
  const plan: Plan = Array.from({ length: fleet.vans }, () => [])
  for (const [index, stop] of stops.entries()) {
    const withRoom = plan.find(round => crates(stops, round) + stop.crates <= fleet.capacity)
    const emptiest = plan.reduce((least, round) => (crates(stops, round) < crates(stops, least) ? round : least))
    ;(withRoom ?? emptiest).push(index)
  }
  return plan
}

/** The plan a driver's instinct gives: always go to the nearest place left that still fits in the van. */
export function planByNearest(stops: readonly Stop[], fleet: Fleet): Plan {
  const left = new Set(stops.keys())
  const plan: Plan = []
  for (let van = 0; van < fleet.vans; van += 1) {
    const round: number[] = []
    let here: { x: number, y: number } = DEPOT
    for (;;) {
      const room = fleet.capacity - crates(stops, round)
      const nearest = [...left].filter(index => stops[index]!.crates <= room).sort((a, b) => distance(here, stops[a]!) - distance(here, stops[b]!))[0]
      if (nearest === undefined) break
      round.push(nearest)
      left.delete(nearest)
      here = stops[nearest]!
    }
    plan.push(round)
  }
  // What no van had room for goes with the emptiest one, over its limit: the page shows it as overloaded.
  for (const index of left) plan.reduce((least, round) => (crates(stops, round) < crates(stops, least) ? round : least)).push(index)
  return plan
}

/** What the search pays for one round: its length, and a heavy price for every crate too many. */
function costOf(stops: readonly Stop[], round: readonly number[], fleet: Fleet): number {
  return roundKm(stops, round) + Math.max(0, crates(stops, round) - fleet.capacity) * OVERLOAD_KM
}

/** A change to try: the rounds it touches, as they would become. */
interface Change {
  vans: number[]
  rounds: number[][]
}

/** Takes one stop from a van and puts it somewhere in the same round or another. */
function moveStop(plan: Plan, random: Random): Change | undefined {
  const from = wholeBelow(random, plan.length)
  const to = wholeBelow(random, plan.length)
  if (plan[from]!.length === 0) return undefined
  const left = [...plan[from]!]
  const [stop] = left.splice(wholeBelow(random, left.length), 1)
  const joined = from === to ? left : [...plan[to]!]
  joined.splice(wholeBelow(random, joined.length + 1), 0, stop!)
  return from === to ? { vans: [from], rounds: [joined] } : { vans: [from, to], rounds: [left, joined] }
}

/** Swaps two stops between two vans. */
function swapStops(plan: Plan, random: Random): Change | undefined {
  const one = wholeBelow(random, plan.length)
  const two = wholeBelow(random, plan.length)
  if (one === two || plan[one]!.length === 0 || plan[two]!.length === 0) return undefined
  const first = [...plan[one]!]
  const second = [...plan[two]!]
  const here = wholeBelow(random, first.length)
  const there = wholeBelow(random, second.length)
  const held = first[here]!
  first[here] = second[there]!
  second[there] = held
  return { vans: [one, two], rounds: [first, second] }
}

/** Turns part of a round around, which undoes a crossing (the 2-opt move). */
function turnAround(plan: Plan, random: Random): Change | undefined {
  const van = wholeBelow(random, plan.length)
  const round = plan[van]!
  if (round.length < 3) return undefined
  const start = wholeBelow(random, round.length - 1)
  const end = start + 1 + wholeBelow(random, round.length - start - 1)
  return { vans: [van], rounds: [[...round.slice(0, start), ...round.slice(start, end + 1).reverse(), ...round.slice(end + 1)]] }
}

/** Searches for a shorter plan, handing back how it stands after every slice of changes, so a page can draw it. */
export function* searchPlan(stops: readonly Stop[], fleet: Fleet, settings: { seed?: number, changes?: number, slice?: number } = {}): Generator<Progress, void> {
  const { seed = 11, changes = 240_000, slice = 4_000 } = settings
  const random = randomFrom(seed)
  const current = planAsListed(stops, fleet).map(round => [...round])
  let cost = current.reduce((sum, round) => sum + costOf(stops, round, fleet), 0)
  let best = current.map(round => [...round])
  let bestCost = cost
  const moves = [moveStop, turnAround, swapStops, turnAround]
  // How bad a change may be and still be kept falls from a few kilometres to almost nothing.
  const warm = 6
  const cold = 0.02
  for (let tried = 1; tried <= changes; tried += 1) {
    const change = moves[wholeBelow(random, moves.length)]!(current, random)
    if (change) {
      const before = change.vans.reduce((sum, van) => sum + costOf(stops, current[van]!, fleet), 0)
      const after = change.rounds.reduce((sum, round) => sum + costOf(stops, round, fleet), 0)
      const heat = warm * (cold / warm) ** (tried / changes)
      if (after <= before || random() < Math.exp((before - after) / heat)) {
        for (const [index, van] of change.vans.entries()) current[van] = change.rounds[index]!
        cost += after - before
        if (cost < bestCost - 1e-9) {
          bestCost = cost
          best = current.map(round => [...round])
        }
      }
    }
    if (tried % slice === 0 || tried === changes) {
      yield { plan: best.map(round => [...round]), km: planKm(stops, best), tried, done: tried === changes }
    }
  }
}

/** Runs the whole search at once, for a test or a figure. */
export function bestPlan(stops: readonly Stop[], fleet: Fleet, settings: { seed?: number, changes?: number } = {}): Progress {
  let last: Progress | undefined
  for (const progress of searchPlan(stops, fleet, settings)) last = progress
  return last ?? { plan: planAsListed(stops, fleet), km: planKm(stops, planAsListed(stops, fleet)), tried: 0, done: true }
}
