// LB-12 Demand Forecaster: what will sell, how sure that is, and when to reorder. It fits exponential smoothing
// with a damped trend and a weekly pattern (Holt and Winters) to daily sales, choosing how fast it forgets by
// trying many settings on the past. It then checks itself: the last four weeks are hidden, forecast and compared
// with the simplest rule there is, "the same as this day last week". When that rule does better, the page says so.
import { randomFrom, wholeBelow } from './random.ts'

/** The days in the pattern that repeats. */
const WEEK = 7
/** How many days are hidden to check the forecast on, and how many the page looks ahead. */
export const HORIZON = 28
/** The fewest days worth forecasting from: the four hidden weeks and four more to learn from. */
export const FEWEST_DAYS = HORIZON * 2
/** How many possible futures are drawn to say how sure the forecast is. */
const FUTURES = 400

/** How fast the model forgets its level, trend and weekly pattern, and how fast a trend fades. */
export interface Smoothing {
  level: number
  trend: number
  season: number
  damping: number
}

/** Where the model stands after reading the past. */
interface State {
  level: number
  trend: number
  season: number[]
  /** What it got wrong each day, one day ahead, once it had read two weeks. */
  misses: number[]
}

/** A forecast for one day: the middle, and the range eight futures in ten fall in. */
export interface ForecastDay {
  middle: number
  low: number
  high: number
}

/** How the forecast did on the four hidden weeks, beside the simple rule, as units off per day on average. */
export interface Check {
  forecast: number[]
  offBy: number
  simpleOffBy: number
  beatsSimple: boolean
}

/** Everything the page shows about a series. */
export interface Outlook {
  smoothing: Smoothing
  days: ForecastDay[]
  check: Check
}

/** When to reorder, and how much. */
export interface Reorder {
  /** Days from today until the order must go out: 0 is today. */
  orderIn: number
  /** Days from today until the stock runs out in the middle future; undefined when it lasts the four weeks. */
  runsOutIn: number | undefined
  /** How many units to order to cover two weeks after they arrive, safely. */
  units: number
}

/** The average of a list, or 0 for an empty one. */
function mean(values: readonly number[]): number {
  return values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length
}

/** Reads the past with one setting and says where the model stands at the end. */
function read(sales: readonly number[], smoothing: Smoothing): State {
  const first = sales.slice(0, WEEK)
  let level = mean(first)
  let trend = (mean(sales.slice(WEEK, 2 * WEEK)) - level) / WEEK
  const season = first.map(value => value - level)
  const misses: number[] = []
  for (let day = WEEK; day < sales.length; day += 1) {
    const slot = day % WEEK
    const expected = level + smoothing.damping * trend + season[slot]!
    const actual = sales[day]!
    if (day >= 2 * WEEK) misses.push(actual - expected)
    const before = level
    level = smoothing.level * (actual - season[slot]!) + (1 - smoothing.level) * (level + smoothing.damping * trend)
    trend = smoothing.trend * (level - before) + (1 - smoothing.trend) * smoothing.damping * trend
    season[slot] = smoothing.season * (actual - level) + (1 - smoothing.season) * season[slot]!
  }
  return { level, trend, season, misses }
}

/** Every setting worth trying: a coarse grid is enough, since the curve between its points is flat. */
const SETTINGS: readonly Smoothing[] = [0.05, 0.1, 0.2, 0.35, 0.5].flatMap(level =>
  [0.01, 0.05, 0.15].flatMap(trend =>
    [0.05, 0.15, 0.3].flatMap(season =>
      [0.9, 0.98].map(damping => ({ level, trend, season, damping })))))

/** Picks the setting that was least wrong, day by day, on the past it is given. */
function fit(sales: readonly number[]): { smoothing: Smoothing, state: State } {
  let best: { smoothing: Smoothing, state: State, off: number } | undefined
  for (const smoothing of SETTINGS) {
    const state = read(sales, smoothing)
    const off = mean(state.misses.map(miss => miss * miss))
    if (!best || off < best.off) best = { smoothing, state, off }
  }
  return best!
}

/** Draws one possible future: the model goes on, and each day misses by as much as some past day did. */
function future(length: number, start: State, smoothing: Smoothing, days: number, random: () => number): number[] {
  let { level, trend } = start
  const season = [...start.season]
  return Array.from({ length: days }, (_, ahead) => {
    const slot = (length + ahead) % WEEK
    const miss = start.misses.length > 0 ? start.misses[wholeBelow(random, start.misses.length)]! : 0
    const sold = Math.max(0, level + smoothing.damping * trend + season[slot]! + miss)
    const before = level
    level = smoothing.level * (sold - season[slot]!) + (1 - smoothing.level) * (level + smoothing.damping * trend)
    trend = smoothing.trend * (level - before) + (1 - smoothing.trend) * smoothing.damping * trend
    return sold
  })
}

/** Gives the value a share of the way up a sorted list, such as 0.9 for the ninth in ten. */
function atShare(sorted: readonly number[], share: number): number {
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(share * (sorted.length - 1))))]!
}

/** The model's own middle line, with no luck in it: never below nothing sold. */
function middleLine(length: number, state: State, smoothing: Smoothing, days: number): number[] {
  let carried = 0
  return Array.from({ length: days }, (_, ahead) => {
    carried += smoothing.damping ** (ahead + 1)
    return Math.max(0, state.level + carried * state.trend + state.season[(length + ahead) % WEEK]!)
  })
}

/** Draws the possible futures of a series, the same ones every time. */
function futuresOf(sales: readonly number[], days: number): { smoothing: Smoothing, state: State, paths: number[][] } {
  const { smoothing, state } = fit(sales)
  const random = randomFrom(12)
  const paths = Array.from({ length: FUTURES }, () => future(sales.length, state, smoothing, days, random))
  return { smoothing, state, paths }
}

/** Forecasts the next four weeks of a series, and checks the method on the last four. */
export function outlookOf(sales: readonly number[]): Outlook {
  if (sales.length < FEWEST_DAYS) throw new RangeError(`A forecast needs at least ${FEWEST_DAYS} days.`)
  const { smoothing, state, paths } = futuresOf(sales, HORIZON)
  const middle = middleLine(sales.length, state, smoothing, HORIZON)
  const days = middle.map((value, ahead) => {
    const sorted = paths.map(path => path[ahead]!).sort((a, b) => a - b)
    return { middle: value, low: Math.min(value, atShare(sorted, 0.1)), high: Math.max(value, atShare(sorted, 0.9)) }
  })
  return { smoothing, days, check: checkOf(sales) }
}

/** Hides the last four weeks, forecasts them from what came before, and says how far off that was. */
export function checkOf(sales: readonly number[]): Check {
  const known = sales.slice(0, -HORIZON)
  const hidden = sales.slice(-HORIZON)
  const { smoothing, state } = fit(known)
  const forecast = middleLine(known.length, state, smoothing, HORIZON)
  const lastWeek = known.slice(-WEEK)
  const offBy = mean(hidden.map((actual, day) => Math.abs(actual - forecast[day]!)))
  const simpleOffBy = mean(hidden.map((actual, day) => Math.abs(actual - lastWeek[day % WEEK]!)))
  return { forecast, offBy, simpleOffBy, beatsSimple: offBy < simpleOffBy }
}

/** Says when to reorder so that the shelf is empty before the delivery in at most one future in twenty. */
export function reorderOf(sales: readonly number[], stock: number, deliveryDays: number): Reorder {
  const { paths } = futuresOf(sales, HORIZON + deliveryDays + 2 * WEEK)
  /** How much each future has sold by the end of a day, counted from today. */
  const soldBy = (day: number) => paths.map(path => path.slice(0, day).reduce((sum, value) => sum + value, 0)).sort((a, b) => a - b)
  let orderIn = 0
  while (orderIn < HORIZON && atShare(soldBy(orderIn + 1 + deliveryDays), 0.95) <= stock) orderIn += 1
  let runsOutIn: number | undefined
  for (let day = 1; day <= HORIZON; day += 1) {
    if (atShare(soldBy(day), 0.5) > stock) {
      runsOutIn = day
      break
    }
  }
  const arrives = orderIn + deliveryDays
  const needed = atShare(soldBy(arrives + 2 * WEEK), 0.95)
  return { orderIn, runsOutIn, units: Math.max(0, Math.ceil(needed - stock)) }
}

/** The made-up products the demo opens on, each with its own shape. */
export const PRODUCTS = ['weekend', 'growing', 'moved'] as const
/** One of the made-up products. */
export type Product = typeof PRODUCTS[number]

/** Makes a product's 26 weeks of daily sales: a weekly pattern, a trend or a sudden jump, and some luck every day. */
export function salesOf(product: Product): number[] {
  const random = randomFrom({ weekend: 41, growing: 42, moved: 43 }[product])
  const pattern = {
    weekend: [0.72, 0.7, 0.78, 0.9, 1.15, 1.6, 1.3],
    growing: [0.95, 1, 1.05, 1.05, 1.15, 0.95, 0.75],
    moved: [0.9, 0.95, 1, 1, 1.1, 1.15, 0.9],
  }[product]
  // The third product went on a better shelf five weeks before the end, and has sold two and a half times as much since.
  const movedOn = 26 * WEEK - 5 * WEEK
  return Array.from({ length: 26 * WEEK }, (_, day) => {
    const base = { weekend: 46, growing: 22 + day * 0.21, moved: day < movedOn ? 18 : 45 }[product]
    return Math.max(0, Math.round(base * pattern[day % WEEK]! * (0.86 + random() * 0.28)))
  })
}

/** Reads pasted sales: one number a line, or the last column of a table, with decimal commas allowed. Lines without a number are skipped. */
export function readSales(text: string): number[] {
  const sales: number[] = []
  for (const line of text.split(/\r?\n/)) {
    // Where a tab or a semicolon parts the columns, or a number stands alone, a comma is a decimal comma: "12,5" and
    // "1. 1. 2026;12,5". Otherwise a comma parts the columns: "2026-01-01,12".
    const parted = /[;\t]/.test(line)
    const alone = /^\s*\d+,\d+\s*$/.test(line)
    const cell = (alone ? line : line.split(parted ? /[;\t]/ : ',').at(-1) ?? '').trim().replace(',', '.')
    const value = Number(cell)
    if (cell !== '' && Number.isFinite(value) && value >= 0) sales.push(value)
  }
  return sales.slice(-3 * 365)
}
