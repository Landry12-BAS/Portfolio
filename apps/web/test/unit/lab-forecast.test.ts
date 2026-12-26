// Tests of the Demand Forecaster's method (shared/labs/forecast.ts): it carries a pattern and a trend on, it admits when
// a simpler rule does better, the order it suggests keeps the shelf full, and pasted sales are read the way people
// write them.
import { describe, expect, it } from 'vitest'

import { checkOf, FEWEST_DAYS, HORIZON, outlookOf, readSales, reorderOf, salesOf } from '#shared/labs/forecast'

/** The average of some numbers. */
const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length

describe('the forecast', () => {
  it('repeats a week that never changes, with no doubt about it', () => {
    const week = [10, 12, 14, 16, 18, 30, 25]
    const { days, check } = outlookOf(Array.from({ length: 12 }, () => week).flat())

    for (const [at, day] of days.entries()) {
      expect(day.middle).toBeCloseTo(week[at % 7]!, 0)
      expect(day.high - day.low).toBeLessThan(1)
    }
    expect(check.offBy).toBeLessThan(0.5)
  })

  it('carries growth on: the next four weeks sell more than the last four', () => {
    const sales = salesOf('growing')

    expect(mean(outlookOf(sales).days.map(day => day.middle))).toBeGreaterThan(mean(sales.slice(-HORIZON)))
  })

  it('looks four weeks ahead, with the middle inside its range and nothing below zero', () => {
    const { days } = outlookOf(salesOf('weekend'))

    expect(days).toHaveLength(HORIZON)
    expect(days.every(day => day.low <= day.middle && day.middle <= day.high && day.low >= 0)).toBe(true)
  })

  it('refuses to forecast from too little, and says how much it needs', () => {
    expect(() => outlookOf(salesOf('weekend').slice(0, FEWEST_DAYS - 1))).toThrow(String(FEWEST_DAYS))
  })
})

describe('the check on four hidden weeks', () => {
  it('beats "the same as last week" on the steady and the growing product', () => {
    for (const product of ['weekend', 'growing'] as const) expect(checkOf(salesOf(product)).beatsSimple, product).toBe(true)
  })

  it('loses on the product that moved to a better shelf, which is what that product is there to show', () => {
    const check = checkOf(salesOf('moved'))

    expect(check.beatsSimple).toBe(false)
    expect(check.offBy).toBeGreaterThan(check.simpleOffBy * 2)
  })

  it('never looks at the weeks it hides', () => {
    const sales = salesOf('weekend')
    const changed = [...sales.slice(0, -HORIZON), ...sales.slice(-HORIZON).map(() => 999)]

    expect(checkOf(changed).forecast).toEqual(checkOf(sales).forecast)
  })
})

describe('the order', () => {
  const sales = salesOf('weekend')

  it('goes out later with more on the shelf, and earlier with a slower delivery', () => {
    expect(reorderOf(sales, 900, 5).orderIn).toBeGreaterThan(reorderOf(sales, 500, 5).orderIn)
    expect(reorderOf(sales, 600, 12).orderIn).toBeLessThan(reorderOf(sales, 600, 3).orderIn)
  })

  it('is due today when the shelf is empty, and arrives before the stock runs out otherwise', () => {
    expect(reorderOf(sales, 0, 5).orderIn).toBe(0)
    const { orderIn, runsOutIn } = reorderOf(sales, 600, 5)
    expect(orderIn + 5).toBeLessThan(runsOutIn!)
  })

  it('is not needed in the next four weeks when there is plenty', () => {
    expect(reorderOf(sales, 100_000, 5)).toMatchObject({ orderIn: HORIZON, runsOutIn: undefined, units: 0 })
  })
})

describe('pasted sales', () => {
  it('are read as one number a line, a dated table or a spreadsheet\'s columns, in either decimal style', () => {
    expect(readSales('12\n15\n9')).toEqual([12, 15, 9])
    expect(readSales('date,sold\n2026-01-01,12\n2026-01-02,15')).toEqual([12, 15])
    expect(readSales('1. 1. 2026;12,5\r\n2. 1. 2026;7')).toEqual([12.5, 7])
    expect(readSales('12,5\n8,25')).toEqual([12.5, 8.25])
    expect(readSales('Monday\t42')).toEqual([42])
  })

  it('leave out what is not a sale: words, blanks, negatives and infinities', () => {
    expect(readSales('hello\n\n-4\nInfinity\n1e999\n3')).toEqual([3])
  })

  it('keep the last three years at most', () => {
    expect(readSales(Array.from({ length: 5_000 }, (_, day) => day).join('\n'))).toHaveLength(1_095)
  })
})
