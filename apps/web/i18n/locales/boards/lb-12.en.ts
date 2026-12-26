// English text of LB-12's demo, the Demand Forecaster: the product or the visitor's own sales, the forecast with its
// range, the check on four hidden weeks and the reorder. The Czech text is in lb-12.cs.ts and must have exactly
// these keys. Plain text: no markup, no @ or |.
const lb12 = {
  source: 'Whose sales',
  products: {
    weekend: 'Weekend beans',
    growing: 'A growing favourite',
    moved: 'Moved to a better shelf',
    own: 'Your own numbers',
  },
  notes: {
    weekend: 'Steady, and busy every weekend. The easy case.',
    growing: 'A little more every week. The forecast has to carry the growth on.',
    moved: 'Sales jumped five weeks ago. Watch the method get this one wrong.',
    own: 'One day a line, the oldest first. A line such as “2026-01-31, 42” works too.',
  },
  own: {
    label: 'Daily sales',
    example: 'Fill in an example',
    few: 'Days read: {days}. A forecast needs at least {fewest}.',
    read: 'Days read: {days}.',
  },
  chart: {
    title: 'The next four weeks',
    label: 'Daily sales of the last twelve weeks, and the forecast for the next four with its range.',
    sold: 'Sold',
    ahead: 'Forecast, with the range eight futures in ten fall in',
    check: 'What it would have said four weeks ago',
    showCheck: 'Show the check',
    past: 'Day {day}: {value} sold',
    future: 'Day +{day}: about {middle}, likely {low} to {high}',
    hint: 'Point at the chart, or move the slider under it, to read a day.',
    scrub: 'Day to read',
    table: 'The forecast as a table',
    day: 'Day',
    middle: 'About',
    low: 'At least',
    high: 'At most',
  },
  check: {
    title: 'Can you trust it?',
    text: 'The last four weeks were hidden and forecast from what came before.',
    own: 'This forecast',
    simple: 'The same as last week',
    off: 'off by {units} a day',
    wins: 'The forecast wins, so use it.',
    loses: 'The simple rule wins. Something changed that this method learns too slowly, so do not order by it.',
  },
  order: {
    title: 'When to reorder',
    stock: 'In stock',
    delivery: 'Days a delivery takes',
    units: '{units} units',
    days: '{days} days',
    today: 'Order today',
    in: 'Order in {days} days',
    later: 'No order needed in the next four weeks',
    amount: 'How much',
    out: 'Stock runs out around day {day}.',
    lasts: 'Stock lasts all four weeks.',
    rule: 'Ordered then, the shelf stays full in at least nineteen futures out of twenty.',
  },
}

/** The shape the Czech LB-12 text must have. */
export type Lb12Messages = typeof lb12

export default lb12
