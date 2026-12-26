// English text of LB-11's demo, the Route Planner: the map, the vans, the deliveries and the plan compared with the
// two that people make without one. The Czech text is in lb-11.cs.ts and must have exactly these keys. Plain text:
// no markup, no @ or |.
const lb11 = {
  title: 'The day',
  intro: 'Press the map to add a delivery. The square is the depot, and a bigger dot takes more crates.',
  map: 'Map of the day: {stops} deliveries and the rounds of {vans} vans',
  start: 'Plan the rounds',
  running: 'Planning',
  again: 'Plan again',
  asListed: 'Back to the list',
  newDay: 'Another day',
  now: 'All vans together',
  km: '{km} km',
  tried: '{tried} of {all} changes tried',
  vans: 'Vans',
  capacity: 'Crates a van can carry',
  tooMuch: 'The day has {crates} crates and the vans carry {room}. The plan shows which van would be overloaded.',
  compare: {
    title: 'Is it any good?',
    listed: 'In the order of the list',
    nearest: 'Always the nearest next',
    planned: 'Planned',
    waiting: 'not planned yet',
    saved: 'The plan is {km} km shorter than a driver who always goes to the nearest place.',
    same: 'For this day the nearest place next is as good as the plan.',
  },
  rounds: {
    title: 'The rounds',
    van: 'Van {van}',
    load: '{km} km, {crates} of {capacity} crates',
    over: 'Overloaded: {crates} crates, room for {capacity}',
    empty: 'Stays at the depot',
  },
  list: {
    title: 'Deliveries',
    name: 'Where',
    crates: 'Crates',
    van: 'Van',
    remove: 'Remove {name}',
    add: 'Add a delivery',
    full: 'Thirty is the most the map holds.',
    empty: 'No deliveries. Press the map to add one.',
  },
}

/** The shape the Czech LB-11 text must have. */
export type Lb11Messages = typeof lb11

export default lb11
